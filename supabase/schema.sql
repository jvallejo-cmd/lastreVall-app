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

-- =====================================================================
-- FASE DE PRUEBA: invitaciones, uso de la IA y opiniones.
-- Se puede volver a ejecutar sin problema.
-- =====================================================================

-- Invitaciones: solo se puede crear cuenta con un código válido.
create table if not exists public.invites (
  code text primary key,
  nota text,
  max_usos int not null default 1,
  usos int not null default 0,
  activa boolean not null default true,
  creada timestamptz not null default now(),
  ultimo_uso timestamptz
);
alter table public.invites enable row level security; -- sin políticas: solo el servidor la toca

create or replace function public.comprobar_invitacion() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  c text := upper(trim(coalesce(new.raw_user_meta_data->>'invite', '')));
  ok int;
begin
  update public.invites set usos = usos + 1, ultimo_uso = now()
    where code = c and activa and usos < max_usos
    returning 1 into ok;
  if ok is null then
    raise exception 'INVITACION_NO_VALIDA';
  end if;
  return new;
end $$;
drop trigger if exists comprobar_invitacion on auth.users;
create trigger comprobar_invitacion before insert on auth.users
  for each row execute function public.comprobar_invitacion();

-- Tu primer código, para crear tu propia cuenta. Cámbialo si quieres.
insert into public.invites (code, nota, max_usos) values ('FUNDADOR', 'Mi cuenta', 1) on conflict (code) do nothing;

-- Uso de la IA por usuario, día y origen (chat o agentes).
create table if not exists public.uso_ia (
  user_id uuid not null references auth.users (id) on delete cascade,
  dia date not null,
  origen text not null,
  llamadas int not null default 0,
  tokens_in bigint not null default 0,
  tokens_out bigint not null default 0,
  primary key (user_id, dia, origen)
);
alter table public.uso_ia enable row level security; -- sin políticas: solo el servidor la toca

create or replace function public.sumar_uso_ia(p_user uuid, p_origen text, p_in bigint, p_out bigint)
returns void language sql security definer set search_path = public as $$
  insert into public.uso_ia (user_id, dia, origen, llamadas, tokens_in, tokens_out)
  values (p_user, (now() at time zone 'Europe/Madrid')::date, p_origen, 1, p_in, p_out)
  on conflict (user_id, dia, origen) do update set
    llamadas = uso_ia.llamadas + 1,
    tokens_in = uso_ia.tokens_in + excluded.tokens_in,
    tokens_out = uso_ia.tokens_out + excluded.tokens_out;
$$;
revoke all on function public.sumar_uso_ia(uuid, text, bigint, bigint) from public, anon, authenticated;

-- Opiniones de los probadores.
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  texto text not null check (char_length(texto) between 3 and 2000),
  creado timestamptz not null default now()
);
alter table public.feedback enable row level security;
drop policy if exists "feedback propio: crear" on public.feedback;
drop policy if exists "feedback propio: leer" on public.feedback;
create policy "feedback propio: crear" on public.feedback for insert to authenticated with check (user_id = auth.uid());
create policy "feedback propio: leer" on public.feedback for select to authenticated using (user_id = auth.uid());
