-- Private diary schema. Run once in the Supabase SQL editor.
--
-- Access model: the site is static and talks to Supabase directly from the browser,
-- so Row Level Security is the only thing protecting these rows. Every policy below
-- limits access to the row owner. Also turn off "Allow new users to sign up" in
-- Authentication > Sign In / Providers so that no other account can be created.

create table if not exists public.diary_entries (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
	entry_date date not null default current_date,
	title text not null default '',
	content text not null default '',
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create index if not exists diary_entries_user_date_idx
	on public.diary_entries (user_id, entry_date desc, created_at desc);

alter table public.diary_entries enable row level security;

-- Table privileges for the Data API. Newer Supabase projects do not grant these
-- automatically. Nothing is granted to anon; RLS below still limits rows to the owner.
revoke all on public.diary_entries from anon;
grant select, insert, update, delete on public.diary_entries to authenticated;

-- No policy for the anon role: signed-out visitors cannot read or write anything.
drop policy if exists "diary: owner can select" on public.diary_entries;
create policy "diary: owner can select" on public.diary_entries
	for select to authenticated
	using ((select auth.uid()) = user_id);

drop policy if exists "diary: owner can insert" on public.diary_entries;
create policy "diary: owner can insert" on public.diary_entries
	for insert to authenticated
	with check ((select auth.uid()) = user_id);

drop policy if exists "diary: owner can update" on public.diary_entries;
create policy "diary: owner can update" on public.diary_entries
	for update to authenticated
	using ((select auth.uid()) = user_id)
	with check ((select auth.uid()) = user_id);

drop policy if exists "diary: owner can delete" on public.diary_entries;
create policy "diary: owner can delete" on public.diary_entries
	for delete to authenticated
	using ((select auth.uid()) = user_id);

-- Keep updated_at current on every update.
create or replace function public.diary_entries_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
	new.updated_at = now();
	return new;
end;
$$;

drop trigger if exists diary_entries_set_updated_at on public.diary_entries;
create trigger diary_entries_set_updated_at
	before update on public.diary_entries
	for each row execute function public.diary_entries_set_updated_at();
