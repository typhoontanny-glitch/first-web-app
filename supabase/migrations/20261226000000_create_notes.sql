-- Notes table for the Phase 5 demo: every user sees and edits only their own notes.
-- Run in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query) or via the Supabase CLI.

drop table if exists public.notes cascade;

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 200),
  created_at timestamptz not null default now()
);

create index notes_user_id_created_at_idx on public.notes (user_id, created_at desc);

-- Row Level Security: on by default; only the owner can read/write their rows.
alter table public.notes enable row level security;

create policy "Users read own notes" on public.notes
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users insert own notes" on public.notes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update own notes" on public.notes
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete own notes" on public.notes
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- API grants: signed-in users get table privileges (RLS still limits rows);
-- anonymous visitors get nothing.
revoke all on table public.notes from anon;
grant select, insert, update, delete on table public.notes to authenticated;
