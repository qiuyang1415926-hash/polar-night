-- Fingerprint / Face ID sign-in for the author (Supabase passkeys), and more resource file types.
-- Additive and safe to re-run. Requires Authentication → Passkeys enabled in the Supabase dashboard,
-- which creates auth.webauthn_credentials.
begin;

-- A passkey counts only after the author links it from a session that is already strong
-- (GitHub OAuth, or the paired authenticator at aal2). Supabase lets any signed-in session
-- register a passkey, so without this a leaked server password could mint a "fingerprint".
create table if not exists public.site_author_passkeys (
  passkey_id uuid primary key references auth.webauthn_credentials(id) on delete cascade,
  user_id uuid not null references public.site_admins(user_id) on delete cascade,
  linked_at timestamptz not null default now()
);
alter table public.site_author_passkeys enable row level security;
revoke all on public.site_author_passkeys from public, anon, authenticated;

-- The previous rule for is_site_admin, unchanged: OAuth, or aal2 through the paired authenticator.
create or replace function public.is_site_author_strong_session()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.site_admins where user_id = (select auth.uid()))
    and coalesce((select auth.jwt()) -> 'amr' @> '[{"method":"oauth"}]'::jsonb
      or ((select auth.jwt()) ->> 'aal' = 'aal2' and exists(
        select 1 from public.site_author_totp_factors as paired
        join auth.sessions as session on session.user_id = paired.user_id and session.factor_id = paired.factor_id
        where paired.user_id = (select auth.uid()) and session.id = ((select auth.jwt()) ->> 'session_id')::uuid
      )), false);
$$;
revoke all on function public.is_site_author_strong_session() from public, anon, authenticated;
grant execute on function public.is_site_author_strong_session() to authenticated;

-- A passkey session does not record which passkey was used, so it is trusted only while every
-- passkey on the account is a linked one. An unknown passkey switches passkey sign-in off
-- (fail closed) until the author removes it.
create or replace function public.is_site_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_site_author_strong_session() or coalesce(
    exists(select 1 from public.site_admins where user_id = (select auth.uid()))
    and (select auth.jwt()) -> 'amr' @> '[{"method":"passkey"}]'::jsonb
    and exists(select 1 from public.site_author_passkeys where user_id = (select auth.uid()))
    and not exists(
      select 1 from auth.webauthn_credentials as credential
      where credential.user_id = (select auth.uid())
        and not exists(select 1 from public.site_author_passkeys as linked where linked.passkey_id = credential.id)
    ), false);
$$;

create or replace function public.link_site_author_passkey(target_passkey uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  linked boolean;
begin
  if not public.is_site_author_strong_session() then
    return false;
  end if;

  -- Only a passkey made in the last few minutes, by this same user: the one just registered.
  insert into public.site_author_passkeys (passkey_id, user_id)
  select credential.id, credential.user_id
    from auth.webauthn_credentials as credential
    join public.site_admins as admin on admin.user_id = credential.user_id
    where credential.id = target_passkey and credential.user_id = (select auth.uid())
      and credential.created_at > now() - interval '15 minutes'
  on conflict (passkey_id) do nothing
  returning true into linked;

  return coalesce(linked, exists(
    select 1 from public.site_author_passkeys where passkey_id = target_passkey and user_id = (select auth.uid())));
end;
$$;
revoke all on function public.link_site_author_passkey(uuid) from public, anon, authenticated;
grant execute on function public.link_site_author_passkey(uuid) to authenticated;

create or replace function public.site_author_linked_passkeys()
returns uuid[] language sql stable security definer set search_path = '' as $$
  select case when public.is_site_admin()
    then coalesce(array(select passkey_id from public.site_author_passkeys where user_id = (select auth.uid())), '{}')
    else '{}'::uuid[] end;
$$;
revoke all on function public.site_author_linked_passkeys() from public, anon, authenticated;
grant execute on function public.site_author_linked_passkeys() to authenticated;

-- With GitHub sign-in gone, let a session from the paired authenticator also re-pair it.
create or replace function public.link_site_author_totp(target_factor uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid := (select auth.uid());
  linked boolean;
begin
  if not coalesce((select auth.jwt()) ->> 'aal' = 'aal2'
      and ((select auth.jwt()) -> 'amr' @> '[{"method":"oauth"}]'::jsonb or public.is_site_author_strong_session()), false) then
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

-- Resources: Word, PowerPoint, Excel, OpenDocument, LaTeX, Markdown, text, RTF, EPUB and ZIP, up to 50 MB.
update storage.buckets set file_size_limit = 52428800, allowed_mime_types = array[
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.oasis.opendocument.text',
  'application/vnd.oasis.opendocument.presentation',
  'application/vnd.oasis.opendocument.spreadsheet',
  'application/rtf',
  'application/epub+zip',
  'application/zip',
  'application/x-tex',
  'application/x-bibtex',
  'text/markdown',
  'text/plain',
  'text/csv'
] where id = 'site-resources';

commit;
