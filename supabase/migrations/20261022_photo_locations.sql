-- Optional, explicitly chosen locations. Existing RLS on site_photos also protects locations.
alter table public.site_photos
  add column if not exists place_label text not null default '',
  add column if not exists latitude double precision,
  add column if not exists longitude double precision;
alter table public.site_photos drop constraint if exists site_photos_location_check;
alter table public.site_photos add constraint site_photos_location_check check (
  length(place_label) <= 180 and
  ((latitude is null and longitude is null and place_label = '') or
   (latitude is not null and longitude is not null and latitude between -90 and 90 and longitude between -180 and 180))
);
