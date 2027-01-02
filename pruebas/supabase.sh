#!/bin/bash
# Prueba supabase/preparar.sql en un Postgres de verdad, aparte: nadie puede ver ni tocar lo de otro.
# Necesita postgresql instalado. No corre con las demás pruebas: bash pruebas/supabase.sh
set -euo pipefail
cd "$(dirname "$0")/.."
bin=$(ls -d /usr/lib/postgresql/*/bin | tail -1); d=$(mktemp -d); cp supabase/preparar.sql "$d/"; chmod -R 777 "$d"
como() { if [ "$(id -u)" = 0 ]; then runuser -u postgres -- "$@"; else "$@"; fi; }
como "$bin/initdb" -D "$d/datos" -U postgres -A trust >/dev/null
como "$bin/pg_ctl" -D "$d/datos" -o "-k $d -c listen_addresses=''" -w -l "$d/log" start >/dev/null
trap 'como "$bin/pg_ctl" -D "$d/datos" -m immediate stop >/dev/null; rm -rf "$d"' EXIT
sql() { como psql -h "$d" -U postgres -qAtX -v ON_ERROR_STOP=1 "$@"; }
# Lo que Supabase ya trae: los papeles, la tabla de cuentas y auth.uid().
sql <<'S'
create role anon nologin; create role authenticated nologin;
create schema auth; grant usage on schema auth, public to anon, authenticated;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
alter default privileges in schema public grant all on tables to anon, authenticated;
insert into auth.users values ('00000000-0000-0000-0000-00000000000a', 'a'), ('00000000-0000-0000-0000-00000000000b', 'b');
S
sql -f "$d/preparar.sql" 2>/dev/null; sql -f "$d/preparar.sql" 2>/dev/null # dos veces: no daña nada
A=00000000-0000-0000-0000-00000000000a; B=00000000-0000-0000-0000-00000000000b; C1=11111111-1111-1111-1111-111111111111; C2=22222222-2222-2222-2222-222222222222
de() { sql -c "set role authenticated; set request.jwt.claim.sub='$1'; $2" 2>&1 || true; }
sin() { sql -c "set role anon; $1" 2>&1 || true; }
malas=0; ve() { if [[ "$2" == $3 ]]; then echo "  bien  $1"; else echo "  MAL   $1: salió «$2»"; malas=1; fi; }
ve 'guarda la primera' "$(de $A "select guardar_copia('$C1', 'uno') is not null")" t
ve 'y la cambia desde el mismo celular' "$(de $A "select guardar_copia('$C1', 'dos') is not null; select contenido from copias")" $'t\ndos'
ve 'otro celular no la pisa' "$(de $A "select coalesce(guardar_copia('$C2', 'tres')::text, 'nada'); select contenido from copias")" $'nada\ndos'
ve 'a no ser que lo diga' "$(de $A "select guardar_copia('$C2', 'tres', true) is not null; select contenido from copias")" $'t\ntres'
ve 'otra persona no la ve' "$(de $B 'select count(*) from copias')" 0
ve 'ni la cambia' "$(de $B "update copias set contenido = 'x' returning 1; select 'fin'")" fin
ve 'ni la borra' "$(de $B "delete from copias returning 1; select 'fin'")" fin
ve 'ni guarda a nombre de otro' "$(de $B "insert into copias (dueno, aparato, contenido) values ('$A', '$C1', 'x')")" '*row-level security*'
ve 'ni se la pasa a otro' "$(de $A "update copias set dueno = '$B'")" '*row-level security*'
ve 'sin haber entrado no se ve nada' "$(sin 'select * from copias')" '*permission denied*'
ve 'ni se guarda' "$(sin "select guardar_copia('$C1', 'x')")" '*permission denied*'
ve 'ni se borra una cuenta' "$(sin 'select borrar_mi_cuenta()')" '*permission denied*'
ve 'vacía no se guarda' "$(de $A "select guardar_copia('$C2', '')")" '*violates check*'
de $B "select guardar_copia('$C1', 'de b')" >/dev/null; de $A 'select borrar_mi_cuenta()' >/dev/null
ve 'borrar la cuenta se lleva su copia, y solo la suya' "$(sql -c 'select email from auth.users; select contenido from copias')" $'b\nde b'
exit $malas
