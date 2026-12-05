-- 美食星球 (Food planet): places to eat on a map. The blogger adds spots, groups them into routes and
-- attaches photos; visitors add their own spots under a nickname through a checked function, like the
-- mailbox. Photos live in the site-community bucket under guest/food/. Re-runnable; nothing existing changes
-- except that the guest photo clean-up now also leaves food photos alone.
begin;

-- Every photo of a spot is a random file name under guest/food/, used once.
create or replace function public.food_images_ok(p_images text[]) returns boolean language sql immutable set search_path='' as $$
 select coalesce(bool_and(i ~ '^guest/food/[0-9a-f-]{36}\.(jpg|png|webp)$'),true)
  and cardinality(array(select distinct unnest(p_images)))=cardinality(p_images)
 from unnest(p_images) i;
$$;

create table if not exists public.site_food_spots (
 id uuid primary key default gen_random_uuid(),
 author_id uuid references public.site_member_profiles(user_id) on delete cascade,
 guest_name text,
 guest_key text,
 name text not null check(length(trim(name)) between 1 and 60 and name !~ '[[:cntrl:]]'),
 dish text not null default '' check(length(dish)<=80 and dish !~ '[[:cntrl:]]'),
 note text not null default '' check(length(note)<=600),
 address text not null default '' check(length(address)<=160 and address !~ '[[:cntrl:]]'),
 place text not null default '' check(length(place)<=60 and place !~ '[[:cntrl:]]'),
 latitude double precision not null check(latitude between -90 and 90),
 longitude double precision not null check(longitude between -180 and 180),
 kind text not null default 'other' check(kind in ('noodle','rice','snack','hotpot','grill','seafood','sushi','sweet','drink','coffee','bakery','other')),
 route text not null default '' check(length(route)<=40 and route !~ '[[:cntrl:]]'),
 stop smallint check(stop between 1 and 999),
 visited_on date,
 images text[] not null default '{}' check(cardinality(images)<=6 and public.food_images_ok(images)),
 thumb text check(thumb is null or thumb ~ '^guest/food/[0-9a-f-]{36}\.(jpg|png|webp)$'),
 status text not null default 'visible' check(status in ('visible','hidden')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint site_food_spots_author_check check(
  (author_id is not null and guest_name is null)
  or (author_id is null and guest_name is not null and length(trim(guest_name)) between 1 and 40)
 ),
 -- Routes, stop numbers and dates are the blogger's; a visitor's spot carries at most two photos.
 constraint site_food_spots_guest_check check(
  author_id is not null or (route='' and stop is null and visited_on is null and cardinality(images)<=2 and length(note)<=300)
 )
);
create index if not exists site_food_spots_created_idx on public.site_food_spots(created_at);
create index if not exists site_food_spots_guest_idx on public.site_food_spots(guest_key,created_at desc) where guest_key is not null;
alter table public.site_food_spots enable row level security;
-- guest_key (a keyed hash of the sender's address, for rate limits only) is never readable.
revoke all on public.site_food_spots from anon,authenticated;
grant select(id,author_id,guest_name,name,dish,note,address,place,latitude,longitude,kind,route,stop,visited_on,images,thumb,status,created_at,updated_at) on public.site_food_spots to anon,authenticated;
grant insert(author_id,name,dish,note,address,place,latitude,longitude,kind,route,stop,visited_on,images,thumb,status) on public.site_food_spots to authenticated;
grant update(name,dish,note,address,place,latitude,longitude,kind,route,stop,visited_on,images,thumb,status) on public.site_food_spots to authenticated;
grant delete on public.site_food_spots to authenticated;
drop policy if exists "public visible food" on public.site_food_spots;
drop policy if exists "admin reads food" on public.site_food_spots;
drop policy if exists "admin adds food" on public.site_food_spots;
drop policy if exists "admin edits food" on public.site_food_spots;
drop policy if exists "admin removes food" on public.site_food_spots;
create policy "public visible food" on public.site_food_spots for select to anon,authenticated using(status='visible');
create policy "admin reads food" on public.site_food_spots for select to authenticated using((select public.is_site_admin()));
create policy "admin adds food" on public.site_food_spots for insert to authenticated with check((select public.is_site_admin()) and author_id=(select auth.uid()));
create policy "admin edits food" on public.site_food_spots for update to authenticated using((select public.is_site_admin())) with check((select public.is_site_admin()));
create policy "admin removes food" on public.site_food_spots for delete to authenticated using((select public.is_site_admin()));
drop trigger if exists site_food_spots_touch on public.site_food_spots;
create trigger site_food_spots_touch before update on public.site_food_spots for each row execute function public.touch_site_content();

-- How often this visitor, and all visitors together, have added spots lately.
create or replace function public.guest_food_allowed(p_key text) returns boolean language sql stable security definer set search_path='' as $$
 select p_key ~ '^[0-9a-f]{64}$'
  and (select count(*) from public.site_food_spots where guest_key=p_key and created_at>pg_catalog.clock_timestamp()-interval '10 minutes')<6
  and (select count(*) from public.site_food_spots where guest_key=p_key and created_at>pg_catalog.clock_timestamp()-interval '1 day')<30
  and (select count(*) from public.site_food_spots where author_id is null and created_at>pg_catalog.clock_timestamp()-interval '1 minute')<30;
$$;
revoke all on function public.guest_food_allowed(text) from public;
grant execute on function public.guest_food_allowed(text) to anon,authenticated;

-- A visitor's spot: every field is checked here (and by the table), the photos must be freshly uploaded and unused.
create or replace function public.post_guest_food(p_name text,p_spot jsonb,p_images text[],p_thumb text,p_key text) returns uuid language plpgsql security definer set search_path='' as $$
declare new_id uuid;v_images text[]:=coalesce(p_images,'{}');v_thumb text:=nullif(p_thumb,'');v_all text[];
begin
 if p_name is null or length(trim(p_name)) not between 1 and 40 or p_name ~ '[[:cntrl:]]' then raise exception using errcode='22023',message='guest_name'; end if;
 if p_key is null or p_key !~ '^[0-9a-f]{64}$' then raise exception using errcode='22023',message='guest_key'; end if;
 if p_spot is null or jsonb_typeof(p_spot)<>'object' then raise exception using errcode='22023',message='food_spot'; end if;
 if cardinality(v_images)>2 or (v_thumb is not null and cardinality(v_images)=0) then raise exception using errcode='22023',message='food_images'; end if;
 v_all:=v_images||case when v_thumb is null then '{}'::text[] else array[v_thumb] end;
 if not public.food_images_ok(v_all) then raise exception using errcode='22023',message='food_images'; end if;
 if (select count(*) from storage.objects o where o.bucket_id='site-community' and o.name=any(v_all))<>cardinality(v_all) then raise exception using errcode='22023',message='food_images'; end if;
 if exists(select 1 from public.site_food_spots s where s.images&&v_all or s.thumb=any(v_all)) then raise exception using errcode='22023',message='food_images'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guest-food',0));
 if not public.guest_food_allowed(p_key) then raise exception using errcode='P0001',message='guest_rate_limit'; end if;
 insert into public.site_food_spots(guest_name,guest_key,name,dish,note,address,place,latitude,longitude,kind,images,thumb,status,created_at,updated_at)
 values(trim(p_name),p_key,trim(coalesce(p_spot->>'name','')),trim(coalesce(p_spot->>'dish','')),trim(coalesce(p_spot->>'note','')),trim(coalesce(p_spot->>'address','')),trim(coalesce(p_spot->>'place','')),
  (p_spot->>'latitude')::double precision,(p_spot->>'longitude')::double precision,coalesce(p_spot->>'kind','other'),v_images,v_thumb,'visible',pg_catalog.clock_timestamp(),pg_catalog.clock_timestamp())
 returning id into new_id;
 return new_id;
end;
$$;
revoke all on function public.post_guest_food(text,jsonb,text[],text,text) from public;
grant execute on function public.post_guest_food(text,jsonb,text[],text,text) to anon,authenticated;

-- 想吃 ("I want to eat this"): once per device per spot. `reactor` is a keyed hash of a random id kept in the
-- visitor's browser; `guest_key` (a keyed hash of the address) only rate-limits. Neither is readable.
create table if not exists public.site_food_marks (
 spot_id uuid not null references public.site_food_spots(id) on delete cascade,
 reactor text not null check(reactor ~ '^[0-9a-f]{64}$'),
 guest_key text not null check(guest_key ~ '^[0-9a-f]{64}$'),
 created_at timestamptz not null default now(),
 primary key(spot_id,reactor)
);
create index if not exists site_food_marks_guest_idx on public.site_food_marks(guest_key,created_at desc);
alter table public.site_food_marks enable row level security;
revoke all on public.site_food_marks from anon,authenticated;

create or replace function public.food_mark_counts() returns table(spot_id uuid,total int) language sql stable security definer set search_path='' as $$
 select m.spot_id,count(*)::int from public.site_food_marks m join public.site_food_spots s on s.id=m.spot_id and s.status='visible' group by m.spot_id;
$$;
revoke all on function public.food_mark_counts() from public;
grant execute on function public.food_mark_counts() to anon,authenticated;

create or replace function public.toggle_food_mark(p_spot uuid,p_reactor text,p_key text)
returns table(active boolean,total int) language plpgsql security definer set search_path='' as $$
begin
 if p_reactor is null or p_reactor !~ '^[0-9a-f]{64}$' or p_key is null or p_key !~ '^[0-9a-f]{64}$' then raise exception using errcode='22023',message='mark_key'; end if;
 if not exists(select 1 from public.site_food_spots where id=p_spot and status='visible') then raise exception using errcode='22023',message='mark_spot'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('food-mark:'||p_key,0));
 delete from public.site_food_marks m where m.spot_id=p_spot and m.reactor=p_reactor;
 if found then active:=false;
 else
  if (select count(*) from public.site_food_marks m where m.guest_key=p_key and m.created_at>pg_catalog.clock_timestamp()-interval '1 minute')>=30 then
   raise exception using errcode='P0001',message='mark_rate_limit';
  end if;
  insert into public.site_food_marks(spot_id,reactor,guest_key,created_at) values(p_spot,p_reactor,p_key,pg_catalog.clock_timestamp());
  active:=true;
 end if;
 select count(*)::int into total from public.site_food_marks m where m.spot_id=p_spot;
 return next;
end;
$$;
revoke all on function public.toggle_food_mark(uuid,text,text) from public;
grant execute on function public.toggle_food_mark(uuid,text,text) to anon,authenticated;

-- Photos: anyone may add a new file under guest/food (as under guest/letters and guest/comments); it is shown
-- only once a visible spot uses it.
drop policy if exists "guest image upload" on storage.objects;
create policy "guest image upload" on storage.objects for insert to anon,authenticated with check(
 bucket_id='site-community' and (storage.foldername(name))[1]='guest'
 and (storage.foldername(name))[2] in ('letters','comments','food')
 and name ~ '^guest/(letters|comments|food)/[0-9a-f-]{36}\.(jpg|png|webp)$'
);
drop policy if exists "food image read" on storage.objects;
-- objects.name is spelled out: inside the subquery a bare `name` would be the spot's own name column.
create policy "food image read" on storage.objects for select to anon,authenticated using(
 bucket_id='site-community' and objects.name like 'guest/food/%'
 and exists(select 1 from public.site_food_spots f where f.status='visible' and (objects.name=any(f.images) or f.thumb=objects.name))
);
-- Unattached guest photos may still be removed, but never one a letter, a comment or a food spot uses.
-- The food check looks past row security, so a hidden spot's photos are protected too.
create or replace function public.food_image_used(p_name text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.site_food_spots f where p_name=any(f.images) or f.thumb=p_name);
$$;
revoke all on function public.food_image_used(text) from public;
grant execute on function public.food_image_used(text) to anon,authenticated;
drop policy if exists "guest orphan cleanup" on storage.objects;
create policy "guest orphan cleanup" on storage.objects for delete to anon,authenticated using(
 bucket_id='site-community' and (storage.foldername(name))[1]='guest'
 and not exists(select 1 from public.site_letters l where l.image_path=name)
 and not exists(select 1 from public.site_letter_comments c where c.image_path=name)
 and not public.food_image_used(name)
);
create or replace function public.guest_orphan_images() returns setof text language sql stable security definer set search_path='' as $$
 select o.name from storage.objects o
 where o.bucket_id='site-community' and o.name like 'guest/%' and o.created_at<pg_catalog.now()-interval '1 hour'
  and not exists(select 1 from public.site_letters l where l.image_path=o.name)
  and not exists(select 1 from public.site_letter_comments c where c.image_path=o.name)
  and not exists(select 1 from public.site_food_spots f where o.name=any(f.images) or f.thumb=o.name)
 order by o.created_at limit 50;
$$;
revoke all on function public.guest_orphan_images() from public;
grant execute on function public.guest_orphan_images() to anon,authenticated;

commit;
