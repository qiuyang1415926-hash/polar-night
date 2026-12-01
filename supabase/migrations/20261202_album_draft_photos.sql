-- Album-only photos: a photo can stay a draft (kept out of "全部影像") and still be shown inside a
-- published album that includes it. Re-runnable; nothing existing is changed or removed.
begin;

-- A draft photo is readable once a published album lists it ("photo:<id>" in the album's document).
drop policy if exists "read album photos" on public.site_photos;
create policy "read album photos" on public.site_photos for select to anon,authenticated using(
 status='draft' and exists(
  select 1 from public.site_posts a
  where a.category='cms:album' and a.status='published' and position(('photo:'||site_photos.id::text) in a.body)>0
 )
);

-- Its file follows the same rule: the lookup below runs under the policies above, so it finds
-- published photos and album drafts only.
drop policy if exists "site media read" on storage.objects;
create policy "site media read" on storage.objects for select to anon,authenticated using(
 bucket_id='site-media' and ((select public.is_site_admin()) or exists(
  select 1 from public.site_photos p where p.object_path=name and p.status in ('published','draft')
 ))
);

commit;
