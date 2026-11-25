begin;

create table if not exists public.site_author_totp_factors (
  user_id uuid primary key references public.site_admins(user_id) on delete cascade,
  factor_id uuid not null references auth.mfa_factors(id) on delete cascade
);
alter table public.site_author_totp_factors enable row level security;
revoke all on public.site_author_totp_factors from public, anon, authenticated;

-- Keep OAuth as an independent sign-in method. For codes, accept only the
-- factor that the existing owner linked after signing in with OAuth.
create or replace function public.is_site_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.site_admins where user_id = (select auth.uid()))
    and coalesce((select auth.jwt()) -> 'amr' @> '[{"method":"oauth"}]'::jsonb
      or ((select auth.jwt()) ->> 'aal' = 'aal2' and exists(
        select 1 from public.site_author_totp_factors as paired
        join auth.sessions as session on session.user_id = paired.user_id and session.factor_id = paired.factor_id
        where paired.user_id = (select auth.uid()) and session.id = ((select auth.jwt()) ->> 'session_id')::uuid
      )), false);
$$;

create or replace function public.link_site_author_totp(target_factor uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid := (select auth.uid());
  linked boolean;
begin
  if not coalesce((select auth.jwt()) ->> 'aal' = 'aal2'
      and (select auth.jwt()) -> 'amr' @> '[{"method":"oauth"}]'::jsonb, false) then
    return false;
  end if;

  insert into public.site_author_totp_factors (user_id, factor_id)
  select admin.user_id, factor.id
    from public.site_admins as admin
    join auth.mfa_factors as factor on factor.user_id = admin.user_id
    join auth.sessions as session on session.user_id = admin.user_id and session.factor_id = factor.id
    where admin.user_id = owner_id and session.id = ((select auth.jwt()) ->> 'session_id')::uuid
      and factor.id = target_factor and factor.factor_type = 'totp' and factor.status = 'verified'
  on conflict (user_id) do update set factor_id = excluded.factor_id
  returning true into linked;

  return coalesce(linked, false);
end;
$$;
revoke all on function public.link_site_author_totp(uuid) from public, anon, authenticated;
grant execute on function public.link_site_author_totp(uuid) to authenticated;

create table if not exists public.site_author_totp_attempts (
  user_id uuid primary key references public.site_admins(user_id) on delete cascade,
  attempted_at timestamptz[] not null
);
alter table public.site_author_totp_attempts enable row level security;
revoke all on public.site_author_totp_attempts from public, anon, authenticated;

-- Reserve an attempt atomically across all application instances.
-- A 6-digit code is the only secret on this path, so allow 5 per rolling hour and 20 per rolling day.
-- Only the configured password flow for a registered admin can reach this counter.
create or replace function public.claim_site_author_totp_attempt()
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid := (select auth.uid());
  now_at timestamptz := clock_timestamp();
  allowed boolean;
begin
  if not coalesce((select auth.jwt()) ->> 'aal' = 'aal1'
      and (select auth.jwt()) -> 'amr' @> '[{"method":"password"}]'::jsonb, false)
      or not exists(select 1 from public.site_author_totp_factors where user_id = owner_id) then
    return false;
  end if;

  insert into public.site_author_totp_attempts as attempts (user_id, attempted_at)
  values (owner_id, array[now_at])
  on conflict (user_id) do update
    set attempted_at = array(select time_at from unnest(attempts.attempted_at) as previous(time_at)
        where time_at > now_at - interval '1 day') || now_at
    where (select count(*) from unnest(attempts.attempted_at) as previous(time_at)
        where time_at > now_at - interval '1 hour') < 5
      and (select count(*) from unnest(attempts.attempted_at) as previous(time_at)
        where time_at > now_at - interval '1 day') < 20
  returning true into allowed;

  return coalesce(allowed, false);
end;
$$;
revoke all on function public.claim_site_author_totp_attempt() from public, anon, authenticated;
grant execute on function public.claim_site_author_totp_attempt() to authenticated;

commit;
