-- Public home and music; member-only collections. Public letters with owner-only publishing.
-- Re-runnable: existing articles, photos, administrators and storage objects are preserved.
begin;

drop policy if exists "read published posts" on public.site_posts;
drop policy if exists "members read published posts" on public.site_posts;
drop policy if exists "public home and music" on public.site_posts;
create policy "members read published posts" on public.site_posts for select to authenticated using (status='published');
create policy "public home and music" on public.site_posts for select to anon using (status='published' and category in ('cms:home','cms:music'));
drop policy if exists "read published photos" on public.site_photos;
drop policy if exists "members read published photos" on public.site_photos;
drop policy if exists "public home and music covers" on public.site_photos;
create policy "members read published photos" on public.site_photos for select to authenticated using (status='published');
create policy "public home and music covers" on public.site_photos for select to anon using (
 status='published' and exists(select 1 from public.site_posts p where case
  when p.status='published' and p.category='cms:home' then p.body::jsonb->'data'->>'heroImage'='/api/media/'||site_photos.id::text
  when p.status='published' and p.category='cms:music' then p.body::jsonb->'data'->>'cover'='/api/media/'||site_photos.id::text
  else false end)
);

create table if not exists public.site_member_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check(length(trim(display_name)) between 1 and 50),
 avatar_path text check(avatar_path is null or (avatar_path like user_id::text||'/avatars/%' and position('..' in avatar_path)=0)),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.site_member_profiles enable row level security;
revoke all on public.site_member_profiles from anon,authenticated;
grant select on public.site_member_profiles to anon,authenticated;
grant insert on public.site_member_profiles to authenticated;
grant update(display_name,avatar_path) on public.site_member_profiles to authenticated;
drop policy if exists "public member names" on public.site_member_profiles;
drop policy if exists "member creates own profile" on public.site_member_profiles;
drop policy if exists "member updates own profile" on public.site_member_profiles;
create policy "public member names" on public.site_member_profiles for select to anon,authenticated using(true);
create policy "member creates own profile" on public.site_member_profiles for insert to authenticated with check(user_id=(select auth.uid()));
create policy "member updates own profile" on public.site_member_profiles for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
drop trigger if exists site_member_profiles_touch on public.site_member_profiles;
create trigger site_member_profiles_touch before update on public.site_member_profiles for each row execute function public.touch_site_content();

create table if not exists public.site_letters (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references public.site_member_profiles(user_id) on delete cascade,
 message text not null default '' check(length(message)<=2000),
 image_path text check(image_path is null or (image_path like author_id::text||'/letters/%' and position('..' in image_path)=0)),
 status text not null default 'visible' check(status in ('visible','hidden')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(length(trim(message))>0 or image_path is not null)
);
create index if not exists site_letters_date_idx on public.site_letters(created_at desc,id desc);
create index if not exists site_letters_author_idx on public.site_letters(author_id,created_at desc);
alter table public.site_letters enable row level security;
revoke all on public.site_letters from anon,authenticated;
grant select on public.site_letters to anon,authenticated;
grant insert on public.site_letters to authenticated;
grant update(status) on public.site_letters to authenticated;
drop policy if exists "public visible letters" on public.site_letters;
drop policy if exists "member reads own letters" on public.site_letters;
drop policy if exists "member sends own letter" on public.site_letters;
drop policy if exists "member withdraws own letter" on public.site_letters;
drop policy if exists "admin reads letters" on public.site_letters;
drop policy if exists "admin moderates letters" on public.site_letters;
create policy "public visible letters" on public.site_letters for select to anon,authenticated using(status='visible');
create policy "member reads own letters" on public.site_letters for select to authenticated using(author_id=(select auth.uid()));
create policy "member sends own letter" on public.site_letters for insert to authenticated with check(author_id=(select auth.uid()) and status='visible');
create policy "member withdraws own letter" on public.site_letters for update to authenticated using(author_id=(select auth.uid())) with check(author_id=(select auth.uid()) and status='hidden');
create policy "admin reads letters" on public.site_letters for select to authenticated using((select public.is_site_admin()));
create policy "admin moderates letters" on public.site_letters for update to authenticated using((select public.is_site_admin())) with check((select public.is_site_admin()));
create or replace function public.prepare_site_letter() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.author_id::text,0));
 if (select count(*) from public.site_letters where author_id=new.author_id and created_at>pg_catalog.clock_timestamp()-interval '1 minute')>=3 then
  raise exception using errcode='P0001',message='letter_rate_limit';
 end if;
 new.created_at=pg_catalog.clock_timestamp();new.updated_at=new.created_at;
 return new;
end;
$$;
revoke all on function public.prepare_site_letter() from public,anon,authenticated;
drop trigger if exists site_letters_prepare on public.site_letters;
create trigger site_letters_prepare before insert on public.site_letters for each row execute function public.prepare_site_letter();
drop trigger if exists site_letters_touch on public.site_letters;
create trigger site_letters_touch before update on public.site_letters for each row execute function public.touch_site_content();

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('site-community','site-community',false,3145728,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "community image read" on storage.objects;
drop policy if exists "community image upload" on storage.objects;
drop policy if exists "community image cleanup" on storage.objects;
create policy "community image read" on storage.objects for select to anon,authenticated using (
 bucket_id='site-community' and (
  (storage.foldername(name))[1]=(select auth.uid())::text
  or exists(select 1 from public.site_member_profiles p where p.avatar_path=name)
  or exists(select 1 from public.site_letters l where l.image_path=name and l.status='visible')
 )
);
create policy "community image upload" on storage.objects for insert to authenticated with check (
 bucket_id='site-community' and (storage.foldername(name))[1]=(select auth.uid())::text
 and (storage.foldername(name))[2] in ('avatars','letters')
);
-- Only unattached files can be removed, so a reused attachment cannot break an existing letter.
create policy "community image cleanup" on storage.objects for delete to authenticated using (
 bucket_id='site-community' and (storage.foldername(name))[1]=(select auth.uid())::text
 and not exists(select 1 from public.site_member_profiles p where p.avatar_path=name)
 and not exists(select 1 from public.site_letters l where l.image_path=name)
);
commit;
