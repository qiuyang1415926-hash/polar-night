-- Public reading with one blogger account. Preserve all content and users.
begin;

drop policy if exists "members read published posts" on public.site_posts;
drop policy if exists "public home and music" on public.site_posts;
drop policy if exists "read published posts" on public.site_posts;
create policy "read published posts" on public.site_posts for select to anon,authenticated using(status='published');

drop policy if exists "members read published photos" on public.site_photos;
drop policy if exists "public home and music covers" on public.site_photos;
drop policy if exists "read published photos" on public.site_photos;
create policy "read published photos" on public.site_photos for select to anon,authenticated using(status='published');

drop policy if exists "member creates own profile" on public.site_member_profiles;
drop policy if exists "member updates own profile" on public.site_member_profiles;
drop policy if exists "blogger creates own profile" on public.site_member_profiles;
drop policy if exists "blogger updates own profile" on public.site_member_profiles;
create policy "blogger creates own profile" on public.site_member_profiles for insert to authenticated with check((select public.is_site_admin()) and user_id=(select auth.uid()));
create policy "blogger updates own profile" on public.site_member_profiles for update to authenticated using((select public.is_site_admin()) and user_id=(select auth.uid())) with check((select public.is_site_admin()) and user_id=(select auth.uid()));

drop policy if exists "member reads own letters" on public.site_letters;
drop policy if exists "member sends own letter" on public.site_letters;
drop policy if exists "member withdraws own letter" on public.site_letters;
drop policy if exists "blogger sends own letter" on public.site_letters;
create policy "blogger sends own letter" on public.site_letters for insert to authenticated with check((select public.is_site_admin()) and author_id=(select auth.uid()) and status='visible');
-- Existing admin read/moderation policies continue to allow reversible withdrawals.

drop policy if exists "community image read" on storage.objects;
create policy "community image read" on storage.objects for select to anon,authenticated using(
 bucket_id='site-community' and (
  (select public.is_site_admin())
  or exists(select 1 from public.site_member_profiles p where p.avatar_path=name)
  or exists(select 1 from public.site_letters l where l.image_path=name and l.status='visible')
 )
);
drop policy if exists "community image upload" on storage.objects;
create policy "community image upload" on storage.objects for insert to authenticated with check(
 bucket_id='site-community' and (select public.is_site_admin())
 and (storage.foldername(name))[1]=(select auth.uid())::text
 and (storage.foldername(name))[2] in ('avatars','letters')
);
drop policy if exists "community image cleanup" on storage.objects;
create policy "community image cleanup" on storage.objects for delete to authenticated using(
 bucket_id='site-community' and (select public.is_site_admin())
 and (storage.foldername(name))[1]=(select auth.uid())::text
 and not exists(select 1 from public.site_member_profiles p where p.avatar_path=name)
 and not exists(select 1 from public.site_letters l where l.image_path=name)
);

commit;
