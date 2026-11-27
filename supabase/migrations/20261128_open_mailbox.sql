-- An open mailbox: anyone can post a postcard or a comment, with or without a photo, under a nickname.
-- Visitors never write to the tables directly: two security-definer functions check every field,
-- the attached photo and the rate limits. The blogger keeps posting as before and can hide anything.
-- Re-runnable; existing letters, profiles and photos are preserved.
begin;

-- Letters: an author is either the blogger (author_id) or a guest (guest_name).
alter table public.site_letters alter column author_id drop not null;
alter table public.site_letters add column if not exists guest_name text;
alter table public.site_letters add column if not exists guest_key text;
alter table public.site_letters drop constraint if exists site_letters_image_path_check;
alter table public.site_letters drop constraint if exists site_letters_author_check;
alter table public.site_letters drop constraint if exists site_letters_guest_name_check;
alter table public.site_letters add constraint site_letters_author_check check(
 (author_id is not null and guest_name is null)
 or (author_id is null and guest_name is not null and length(trim(guest_name)) between 1 and 40)
);
alter table public.site_letters add constraint site_letters_image_path_check check(
 image_path is null or (position('..' in image_path)=0 and (
  (author_id is not null and image_path like author_id::text||'/letters/%')
  or (author_id is null and image_path ~ '^guest/letters/[0-9a-f-]{36}\.(jpg|png|webp)$')
 ))
);
create index if not exists site_letters_guest_idx on public.site_letters(guest_key,created_at desc) where guest_key is not null;

-- guest_key (a keyed hash of the sender's address, used only for rate limits) is never readable.
revoke select on public.site_letters from anon,authenticated;
grant select(id,author_id,guest_name,message,image_path,status,created_at,updated_at) on public.site_letters to anon,authenticated;

-- Comments under a letter.
create table if not exists public.site_letter_comments (
 id uuid primary key default gen_random_uuid(),
 letter_id uuid not null references public.site_letters(id) on delete cascade,
 author_id uuid references public.site_member_profiles(user_id) on delete cascade,
 guest_name text,
 guest_key text,
 message text not null default '' check(length(message)<=1000),
 image_path text,
 status text not null default 'visible' check(status in ('visible','hidden')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(length(trim(message))>0 or image_path is not null),
 constraint site_letter_comments_author_check check(
  (author_id is not null and guest_name is null)
  or (author_id is null and guest_name is not null and length(trim(guest_name)) between 1 and 40)
 ),
 constraint site_letter_comments_image_path_check check(
  image_path is null or image_path ~ '^guest/comments/[0-9a-f-]{36}\.(jpg|png|webp)$'
  or (author_id is not null and image_path like author_id::text||'/comments/%' and position('..' in image_path)=0)
 )
);
create index if not exists site_letter_comments_letter_idx on public.site_letter_comments(letter_id,created_at);
create index if not exists site_letter_comments_guest_idx on public.site_letter_comments(guest_key,created_at desc) where guest_key is not null;
alter table public.site_letter_comments enable row level security;
revoke all on public.site_letter_comments from anon,authenticated;
grant select(id,letter_id,author_id,guest_name,message,image_path,status,created_at,updated_at) on public.site_letter_comments to anon,authenticated;
grant update(status) on public.site_letter_comments to authenticated;
drop policy if exists "public visible comments" on public.site_letter_comments;
drop policy if exists "admin reads comments" on public.site_letter_comments;
drop policy if exists "admin moderates comments" on public.site_letter_comments;
create policy "public visible comments" on public.site_letter_comments for select to anon,authenticated using(
 status='visible' and exists(select 1 from public.site_letters l where l.id=letter_id and l.status='visible')
);
create policy "admin reads comments" on public.site_letter_comments for select to authenticated using((select public.is_site_admin()));
create policy "admin moderates comments" on public.site_letter_comments for update to authenticated using((select public.is_site_admin())) with check((select public.is_site_admin()));
drop trigger if exists site_letter_comments_touch on public.site_letter_comments;
create trigger site_letter_comments_touch before update on public.site_letter_comments for each row execute function public.touch_site_content();

-- The blogger's own letters keep their old limit; guest posts are limited in the functions below.
create or replace function public.prepare_site_letter() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.author_id is not null then
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.author_id::text,0));
  if (select count(*) from public.site_letters where author_id=new.author_id and created_at>pg_catalog.clock_timestamp()-interval '1 minute')>=3 then
   raise exception using errcode='P0001',message='letter_rate_limit';
  end if;
 end if;
 new.created_at=pg_catalog.clock_timestamp();new.updated_at=new.created_at;
 return new;
end;
$$;
revoke all on function public.prepare_site_letter() from public,anon,authenticated;

-- How often this sender, and all guests together, have posted in the last minute. The server asks
-- before uploading a photo, so a post that would be refused never leaves a file behind.
create or replace function public.guest_post_allowed(p_key text) returns boolean language sql stable security definer set search_path='' as $$
 select p_key ~ '^[0-9a-f]{64}$'
  and (select count(*) from public.site_letters where guest_key=p_key and created_at>pg_catalog.clock_timestamp()-interval '1 minute')
    + (select count(*) from public.site_letter_comments where guest_key=p_key and created_at>pg_catalog.clock_timestamp()-interval '1 minute')<3
  and (select count(*) from public.site_letters where author_id is null and created_at>pg_catalog.clock_timestamp()-interval '1 minute')
    + (select count(*) from public.site_letter_comments where author_id is null and created_at>pg_catalog.clock_timestamp()-interval '1 minute')<30;
$$;
revoke all on function public.guest_post_allowed(text) from public;
grant execute on function public.guest_post_allowed(text) to anon,authenticated;

-- Shared checks for a guest post: nickname, text, photo and how often this sender and everyone together post.
create or replace function public.check_guest_post(p_name text,p_message text,p_image text,p_key text,p_folder text,p_limit int) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_name is null or length(trim(p_name)) not between 1 and 40 or p_name ~ '[[:cntrl:]]' then raise exception using errcode='22023',message='guest_name'; end if;
 if p_message is null or length(p_message)>p_limit or (length(trim(p_message))=0 and p_image is null) then raise exception using errcode='22023',message='guest_message'; end if;
 if p_key is null or p_key !~ '^[0-9a-f]{64}$' then raise exception using errcode='22023',message='guest_key'; end if;
 if p_image is not null then
  if p_image !~ ('^guest/'||p_folder||'/[0-9a-f-]{36}\.(jpg|png|webp)$') then raise exception using errcode='22023',message='guest_image'; end if;
  if not exists(select 1 from storage.objects o where o.bucket_id='site-community' and o.name=p_image) then raise exception using errcode='22023',message='guest_image'; end if;
  if exists(select 1 from public.site_letters where image_path=p_image) or exists(select 1 from public.site_letter_comments where image_path=p_image) then raise exception using errcode='22023',message='guest_image'; end if;
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guest-post',0));
 if not public.guest_post_allowed(p_key) then raise exception using errcode='P0001',message='guest_rate_limit'; end if;
end;
$$;
revoke all on function public.check_guest_post(text,text,text,text,text,int) from public,anon,authenticated;

create or replace function public.post_guest_letter(p_name text,p_message text,p_image text,p_key text) returns uuid language plpgsql security definer set search_path='' as $$
declare new_id uuid;
begin
 perform public.check_guest_post(p_name,coalesce(p_message,''),nullif(p_image,''),p_key,'letters',2000);
 insert into public.site_letters(author_id,guest_name,guest_key,message,image_path,status)
 values(null,trim(p_name),p_key,trim(coalesce(p_message,'')),nullif(p_image,''),'visible') returning id into new_id;
 return new_id;
end;
$$;
revoke all on function public.post_guest_letter(text,text,text,text) from public;
grant execute on function public.post_guest_letter(text,text,text,text) to anon,authenticated;

-- The blogger comments under their own name (and avatar); everyone else under a nickname.
create or replace function public.post_letter_comment(p_letter uuid,p_name text,p_message text,p_image text,p_key text) returns uuid language plpgsql security definer set search_path='' as $$
declare new_id uuid;v_owner uuid;
begin
 if not exists(select 1 from public.site_letters where id=p_letter and status='visible') then raise exception using errcode='22023',message='comment_letter'; end if;
 if public.is_site_admin() then
  v_owner:=auth.uid();
  if coalesce(p_message,'')='' and nullif(p_image,'') is null or length(coalesce(p_message,''))>1000 then raise exception using errcode='22023',message='guest_message'; end if;
  if nullif(p_image,'') is not null and p_image !~ '^guest/comments/[0-9a-f-]{36}\.(jpg|png|webp)$' then raise exception using errcode='22023',message='guest_image'; end if;
  insert into public.site_letter_comments(letter_id,author_id,message,image_path,status) values(p_letter,v_owner,trim(coalesce(p_message,'')),nullif(p_image,''),'visible') returning id into new_id;
  return new_id;
 end if;
 perform public.check_guest_post(p_name,coalesce(p_message,''),nullif(p_image,''),p_key,'comments',1000);
 insert into public.site_letter_comments(letter_id,guest_name,guest_key,message,image_path,status,created_at,updated_at)
 values(p_letter,trim(p_name),p_key,trim(coalesce(p_message,'')),nullif(p_image,''),'visible',pg_catalog.clock_timestamp(),pg_catalog.clock_timestamp()) returning id into new_id;
 return new_id;
end;
$$;
revoke all on function public.post_letter_comment(uuid,text,text,text,text) from public;
grant execute on function public.post_letter_comment(uuid,text,text,text,text) to anon,authenticated;

-- Photos: guests may add new files under guest/letters or guest/comments (the bucket caps them at
-- 3 MB, JPEG/PNG/WebP). They are shown only once a visible letter or comment uses them.
drop policy if exists "community image read" on storage.objects;
create policy "community image read" on storage.objects for select to anon,authenticated using(
 bucket_id='site-community' and (
  (select public.is_site_admin())
  or exists(select 1 from public.site_member_profiles p where p.avatar_path=name)
  or exists(select 1 from public.site_letters l where l.image_path=name and l.status='visible')
  or exists(select 1 from public.site_letter_comments c where c.image_path=name and c.status='visible')
 )
);
drop policy if exists "guest image upload" on storage.objects;
create policy "guest image upload" on storage.objects for insert to anon,authenticated with check(
 bucket_id='site-community' and (storage.foldername(name))[1]='guest'
 and (storage.foldername(name))[2] in ('letters','comments')
 and name ~ '^guest/(letters|comments)/[0-9a-f-]{36}\.(jpg|png|webp)$'
);
-- Guest photos that no letter or comment uses can be removed: the server deletes one at once when its
-- post is refused, and sweeps up anything left unattached for over an hour. Names are random and
-- unlisted, and an attached photo can never be deleted this way.
drop policy if exists "guest orphan cleanup" on storage.objects;
create policy "guest orphan cleanup" on storage.objects for delete to anon,authenticated using(
 bucket_id='site-community' and (storage.foldername(name))[1]='guest'
 and not exists(select 1 from public.site_letters l where l.image_path=name)
 and not exists(select 1 from public.site_letter_comments c where c.image_path=name)
);
create or replace function public.guest_orphan_images() returns setof text language sql stable security definer set search_path='' as $$
 select o.name from storage.objects o
 where o.bucket_id='site-community' and o.name like 'guest/%' and o.created_at<pg_catalog.now()-interval '1 hour'
  and not exists(select 1 from public.site_letters l where l.image_path=o.name)
  and not exists(select 1 from public.site_letter_comments c where c.image_path=o.name)
 order by o.created_at limit 50;
$$;
revoke all on function public.guest_orphan_images() from public;
grant execute on function public.guest_orphan_images() to anon,authenticated;
commit;
