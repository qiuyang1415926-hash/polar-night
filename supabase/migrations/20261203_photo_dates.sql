-- An optional date for each photo (when it was taken), chosen in the studio. The public pages show
-- this date only; when it is empty they show no date at all. Re-runnable; nothing existing changes.
alter table public.site_photos add column if not exists taken_on date;
