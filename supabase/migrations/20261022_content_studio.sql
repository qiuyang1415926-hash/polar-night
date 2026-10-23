-- Run once in this project's SQL Editor. No existing content or tables are removed.
begin;
create table public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.site_admins enable row level security;
revoke all on public.site_admins from anon, authenticated;
grant select on public.site_admins to authenticated;
create policy "admin reads own membership" on public.site_admins for select to authenticated using (user_id = (select auth.uid()));
create function public.is_site_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.site_admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to anon, authenticated;
-- Exact existing, verified GitHub account. No self-registration or email-based promotion.
insert into public.site_admins(user_id) values ('da451530-5576-4af0-a167-fa8620954ccf');
create table public.site_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  title text not null check(length(trim(title)) between 1 and 180),
  excerpt text not null check(length(trim(excerpt)) between 1 and 500),
  category text not null check(length(trim(category)) between 1 and 60),
  body text not null check(length(trim(body)) between 1 and 100000),
  published_on date not null default current_date,
  status text not null default 'draft' check(status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() references auth.users(id)
);
create table public.site_photos (
  id uuid primary key default gen_random_uuid(),
  object_path text not null unique,
  title text not null check(length(trim(title)) between 1 and 180),
  english text not null default '' check(length(english) <= 180),
  alt text not null check(length(trim(alt)) between 1 and 500),
  note text not null default '' check(length(note) <= 1000),
  sort_order integer not null default 0 check(sort_order between 0 and 100000),
  status text not null default 'draft' check(status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() references auth.users(id)
);
create index site_posts_public_idx on public.site_posts(status,published_on desc);
create index site_photos_public_idx on public.site_photos(status,sort_order);
create function public.touch_site_content() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = clock_timestamp(); return new; end;
$$;
create trigger site_posts_touch before update on public.site_posts for each row execute function public.touch_site_content();
create trigger site_photos_touch before update on public.site_photos for each row execute function public.touch_site_content();
alter table public.site_posts enable row level security;
alter table public.site_photos enable row level security;
revoke all on public.site_posts, public.site_photos from anon, authenticated;
grant select on public.site_posts, public.site_photos to anon, authenticated;
grant insert, update, delete on public.site_posts, public.site_photos to authenticated;
create policy "read published posts" on public.site_posts for select to anon, authenticated using (status = 'published');
create policy "admin manages posts" on public.site_posts for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "read published photos" on public.site_photos for select to anon, authenticated using (status = 'published');
create policy "admin manages photos" on public.site_photos for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('site-media','site-media',false,10485760,array['image/jpeg','image/png','image/webp']);
create policy "site media read" on storage.objects for select to anon, authenticated using (
 bucket_id = 'site-media' and ((select public.is_site_admin()) or exists (select 1 from public.site_photos p where p.object_path = name and p.status = 'published'))
);
create policy "site media admin upload" on storage.objects for insert to authenticated with check (
 bucket_id = 'site-media' and (select public.is_site_admin()) and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy "site media admin cleanup" on storage.objects for delete to authenticated using (bucket_id = 'site-media' and (select public.is_site_admin()));
commit;
