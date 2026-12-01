-- Mailbox, part two: the blogger's own little questions, and quick reactions on postcards.
-- Re-runnable; existing letters, comments and photos are untouched.
begin;

-- Questions the blogger adds in the studio. The built-in questions live in the site's code; a row whose
-- zh matches one of them with status 'hidden' takes that built-in question out of the composer.
create table if not exists public.site_mailbox_prompts (
 id uuid primary key default gen_random_uuid(),
 theme text not null check(theme in ('school','now','heart','small','far')),
 zh text not null unique check(length(trim(zh)) between 1 and 80 and zh !~ '[[:cntrl:]]'),
 en text not null default '' check(length(en)<=160 and en !~ '[[:cntrl:]]'),
 status text not null default 'visible' check(status in ('visible','hidden')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.site_mailbox_prompts enable row level security;
revoke all on public.site_mailbox_prompts from anon,authenticated;
grant select on public.site_mailbox_prompts to anon,authenticated;
grant insert,update,delete on public.site_mailbox_prompts to authenticated;
drop policy if exists "public reads prompts" on public.site_mailbox_prompts;
drop policy if exists "admin manages prompts" on public.site_mailbox_prompts;
create policy "public reads prompts" on public.site_mailbox_prompts for select to anon,authenticated using(true);
create policy "admin manages prompts" on public.site_mailbox_prompts for all to authenticated using((select public.is_site_admin())) with check((select public.is_site_admin()));
drop trigger if exists site_mailbox_prompts_touch on public.site_mailbox_prompts;
create trigger site_mailbox_prompts_touch before update on public.site_mailbox_prompts for each row execute function public.touch_site_content();

-- Reactions: one of five small marks, once per device per postcard. `reactor` is a keyed hash of a random
-- id kept in the visitor's browser; `guest_key` (a keyed hash of the address) only rate-limits. Neither is readable.
create table if not exists public.site_letter_reactions (
 letter_id uuid not null references public.site_letters(id) on delete cascade,
 kind text not null check(kind in ('moon','hug','spark','laugh','sprout')),
 reactor text not null check(reactor ~ '^[0-9a-f]{64}$'),
 guest_key text not null check(guest_key ~ '^[0-9a-f]{64}$'),
 created_at timestamptz not null default now(),
 primary key(letter_id,kind,reactor)
);
create index if not exists site_letter_reactions_guest_idx on public.site_letter_reactions(guest_key,created_at desc);
alter table public.site_letter_reactions enable row level security;
revoke all on public.site_letter_reactions from anon,authenticated;
grant select(letter_id,kind) on public.site_letter_reactions to anon,authenticated;
drop policy if exists "public reads reactions" on public.site_letter_reactions;
create policy "public reads reactions" on public.site_letter_reactions for select to anon,authenticated using(
 exists(select 1 from public.site_letters l where l.id=letter_id and l.status='visible')
);

-- Adds the mark, or takes it back if this device already left it. Returns whether it is on now and the new total.
create or replace function public.toggle_letter_reaction(p_letter uuid,p_kind text,p_reactor text,p_key text)
returns table(active boolean,total int) language plpgsql security definer set search_path='' as $$
begin
 if p_kind is null or p_kind not in ('moon','hug','spark','laugh','sprout') then raise exception using errcode='22023',message='reaction_kind'; end if;
 if p_reactor is null or p_reactor !~ '^[0-9a-f]{64}$' or p_key is null or p_key !~ '^[0-9a-f]{64}$' then raise exception using errcode='22023',message='reaction_key'; end if;
 if not exists(select 1 from public.site_letters where id=p_letter and status='visible') then raise exception using errcode='22023',message='reaction_letter'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('reaction:'||p_key,0));
 delete from public.site_letter_reactions r where r.letter_id=p_letter and r.kind=p_kind and r.reactor=p_reactor;
 if found then active:=false;
 else
  if (select count(*) from public.site_letter_reactions r where r.guest_key=p_key and r.created_at>pg_catalog.clock_timestamp()-interval '1 minute')>=30 then
   raise exception using errcode='P0001',message='reaction_rate_limit';
  end if;
  insert into public.site_letter_reactions(letter_id,kind,reactor,guest_key,created_at) values(p_letter,p_kind,p_reactor,p_key,pg_catalog.clock_timestamp());
  active:=true;
 end if;
 select count(*)::int into total from public.site_letter_reactions r where r.letter_id=p_letter and r.kind=p_kind;
 return next;
end;
$$;
revoke all on function public.toggle_letter_reaction(uuid,text,text,text) from public;
grant execute on function public.toggle_letter_reaction(uuid,text,text,text) to anon,authenticated;

commit;
