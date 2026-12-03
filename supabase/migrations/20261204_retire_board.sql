-- The Board was retired. Visitors may again read only the files of published resources, and the owner
-- may delete files from the resource bucket (the studio uses this to clear the Board's old attachments).
-- Safe to re-run.
begin;
drop policy if exists "site resource file read" on storage.objects;
create policy "site resource file read" on storage.objects for select to anon,authenticated using(
 bucket_id='site-resources' and ((select public.is_site_admin()) or exists(
  select 1 from public.site_posts p where
  case when p.category='cms:resource' and p.status='published' then (p.body::jsonb->'data'->>'objectPath')=name else false end
 ))
);
drop policy if exists "site resource owner delete" on storage.objects;
create policy "site resource owner delete" on storage.objects for delete to authenticated using(
 bucket_id='site-resources' and (select public.is_site_admin())
);
commit;
