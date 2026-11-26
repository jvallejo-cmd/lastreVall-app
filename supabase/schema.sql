-- Lastre · base de datos. Pégalo entero en Supabase → SQL Editor → Run.

-- Todos los datos del usuario son documentos JSON con una ruta ("log/2026-11-30", "perfil/inicio"…).
create table if not exists public.docs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  path text not null check (char_length(path) between 3 and 300),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, path)
);

-- Cada usuario solo ve y cambia lo suyo.
alter table public.docs enable row level security;
drop policy if exists "docs propios: leer" on public.docs;
drop policy if exists "docs propios: crear" on public.docs;
drop policy if exists "docs propios: cambiar" on public.docs;
drop policy if exists "docs propios: borrar" on public.docs;
create policy "docs propios: leer"   on public.docs for select to authenticated using (user_id = auth.uid());
create policy "docs propios: crear"  on public.docs for insert to authenticated with check (user_id = auth.uid());
create policy "docs propios: cambiar" on public.docs for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "docs propios: borrar" on public.docs for delete to authenticated using (user_id = auth.uid());

-- Tiempo real: la app se actualiza sola cuando los agentes escriben.
alter table public.docs replica identity full;
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

-- Fotos de progreso: carpeta privada por usuario.
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', false) on conflict (id) do nothing;
drop policy if exists "fotos propias" on storage.objects;
create policy "fotos propias" on storage.objects for all to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
