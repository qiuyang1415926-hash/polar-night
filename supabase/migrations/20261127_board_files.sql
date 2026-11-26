-- Files attached to Board pieces live in the same private bucket as resource files.
-- Visitors may read a file only while the resource or Board piece that uses it is published.
-- Additive and safe to re-run.
begin;
drop policy if exists "site resource pdf read" on storage.objects;
drop policy if exists "site resource file read" on storage.objects;
create policy "site resource file read" on storage.objects for select to anon,authenticated using(
 bucket_id='site-resources' and ((select public.is_site_admin()) or exists(
  select 1 from public.site_posts p where
  case when p.category in ('cms:resource','cms:board') and p.status='published' then (p.body::jsonb->'data'->>'objectPath')=name else false end
 ))
);
commit;
