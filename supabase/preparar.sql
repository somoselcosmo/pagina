-- Prepara el proyecto de Supabase para guardar las copias. Se pega completo en «SQL Editor» y se corre una vez.
-- Se puede correr otra vez sin dañar nada. Cómo funciona todo: notas/45-entrar-con-cuenta.md

-- Una sola copia por persona. Llega cifrada desde el celular: aquí nadie la puede leer.
create table if not exists public.copias (
  dueno uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  -- El celular que la está guardando: uno a la vez
  aparato uuid not null,
  contenido text not null check (octet_length(contenido) between 1 and 12000000),
  cuando timestamptz not null default now()
);

-- Cada persona solo llega a su fila. Sin haber entrado, a ninguna.
alter table public.copias enable row level security;
alter table public.copias force row level security;
revoke all on table public.copias from anon, authenticated;
grant select, insert, update, delete on table public.copias to authenticated;

drop policy if exists "ver la mia" on public.copias;
create policy "ver la mia" on public.copias for select to authenticated using ((select auth.uid()) = dueno);
drop policy if exists "crear la mia" on public.copias;
create policy "crear la mia" on public.copias for insert to authenticated with check ((select auth.uid()) = dueno);
drop policy if exists "cambiar la mia" on public.copias;
create policy "cambiar la mia" on public.copias for update to authenticated using ((select auth.uid()) = dueno) with check ((select auth.uid()) = dueno);
drop policy if exists "borrar la mia" on public.copias;
create policy "borrar la mia" on public.copias for delete to authenticated using ((select auth.uid()) = dueno);

-- Guarda la copia. Si la tiene otro celular no la toca, a no ser que la persona haya dicho que sigue en este (`tomar`).
-- Devuelve cuándo quedó, o nada si la tiene otro. Corre con los permisos de quien la llama: valen las reglas de arriba.
create or replace function public.guardar_copia(aparato uuid, contenido text, tomar boolean default false)
returns timestamptz
language sql
security invoker
set search_path = ''
as $$
  insert into public.copias as c (dueno, aparato, contenido, cuando)
  values ((select auth.uid()), guardar_copia.aparato, guardar_copia.contenido, now())
  on conflict (dueno) do update
    set aparato = excluded.aparato, contenido = excluded.contenido, cuando = excluded.cuando
    where c.aparato = excluded.aparato or guardar_copia.tomar
  returning c.cuando;
$$;
revoke execute on function public.guardar_copia(uuid, text, boolean) from public, anon;
grant execute on function public.guardar_copia(uuid, text, boolean) to authenticated;

-- Borra la cuenta de quien la llama, y con ella su copia. Solo puede borrar la propia: no recibe cuál.
create or replace function public.borrar_mi_cuenta()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.borrar_mi_cuenta() from public, anon;
grant execute on function public.borrar_mi_cuenta() to authenticated;
