-- Additive and safe to re-run. This does not change existing image storage or administrators.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('site-audio','site-audio',false,20971520,array['audio/mpeg','audio/wav','audio/ogg','audio/mp4','audio/x-wav'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "site audio read" on storage.objects;
create policy "site audio read" on storage.objects for select to anon,authenticated using(
 bucket_id='site-audio' and ((select public.is_site_admin()) or exists(
  select 1 from public.site_posts p where
  case when p.category='cms:music' and p.status='published' then (p.body::jsonb->'data'->>'objectPath')=name else false end
 ))
);
drop policy if exists "site audio owner upload" on storage.objects;
create policy "site audio owner upload" on storage.objects for insert to authenticated with check(
 bucket_id='site-audio' and (select public.is_site_admin()) and (storage.foldername(name))[1]=(select auth.uid())::text
);
commit;
