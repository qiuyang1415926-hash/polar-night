-- Private fitness log: workouts (typed in from the Apple Watch's Fitness app) and daily weight.
-- Only the site admin can read or write either table. Re-runnable; nothing existing is touched.
begin;

create table if not exists public.site_fitness_workouts (
 id uuid primary key default gen_random_uuid(),
 started_at timestamptz not null,
 activity text not null check(length(trim(activity)) between 1 and 40),
 duration_min numeric(6,1) not null check(duration_min > 0 and duration_min <= 1440),
 kcal integer check(kcal between 0 and 20000),
 avg_hr smallint check(avg_hr between 20 and 250),
 max_hr smallint check(max_hr between 20 and 250),
 distance_km numeric(7,2) check(distance_km >= 0 and distance_km <= 1000),
 note text not null default '' check(length(note) <= 500),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists site_fitness_workouts_started_idx on public.site_fitness_workouts(started_at desc);

create table if not exists public.site_fitness_weights (
 day date primary key,
 kg numeric(5,2) not null check(kg between 20 and 300),
 updated_at timestamptz not null default now()
);

alter table public.site_fitness_workouts enable row level security;
alter table public.site_fitness_weights enable row level security;
revoke all on public.site_fitness_workouts, public.site_fitness_weights from anon, authenticated;
grant select, insert, update, delete on public.site_fitness_workouts, public.site_fitness_weights to authenticated;

drop policy if exists "admin manages workouts" on public.site_fitness_workouts;
drop policy if exists "admin manages weights" on public.site_fitness_weights;
create policy "admin manages workouts" on public.site_fitness_workouts for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
create policy "admin manages weights" on public.site_fitness_weights for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));

commit;
