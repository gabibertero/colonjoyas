#!/bin/sh
# Solo un PostgreSQL desechable, sin red, sin puertos ni secretos de la tienda.
set -eu
cd "$(dirname "$0")/.."
test "$(docker context show)" = desktop-linux
test -z "${DOCKER_HOST-}"
docker_local() { docker --context desktop-linux "$@"; }
umask 077
tmp=$(mktemp -d)
contenedor=
base="cj055_$(openssl rand -hex 6)_restaurada"
cleanup() {
  if [ -n "$contenedor" ]; then docker_local rm -fv "$contenedor" >/dev/null; fi
  rm -rf "$tmp"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
contenedor=$(docker_local run -d --pull never --network none -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine)
db() { docker_local exec -i "$contenedor" "$@"; }
sql() { db psql -XqAt -v ON_ERROR_STOP=1 -U postgres -d "$base" "$@"; }
listo() {
  for i in $(seq 1 60); do
    if db pg_isready -q -h 127.0.0.1 -U postgres -d postgres; then return; fi
    sleep 1
  done
  echo 'No arrancó el PostgreSQL desechable' >&2
  return 1
}
esperar() {
  for i in $(seq 1 100); do
    if [ "$(sql -c "$1")" = t ]; then return; fi
    sleep 0.1
  done
  echo "No se observó el estado de concurrencia: $1" >&2
  return 1
}
listo
db createdb -U postgres "$base"
sql -c 'CREATE SCHEMA catalogo'
inventario=prisma/migrations/202612180001_inventario_ensayo/migration.sql
for migracion in prisma/migrations/*/migration.sql; do
  [ "$migracion" = "$inventario" ] || sql < "$migracion"
done
# Regresión del catálogo previo, incluida la validación de publicación.
sql < tests/catalogo-db.sql
db sh -s -- "$base" < tests/publicacion.sh
# La migración se aplica con una ficha y una variante ya existentes.
sql < "$inventario"
test "$(sql -c 'SELECT count(*) FROM catalogo."PiezaPublica"')" = 1
test "$(sql -c 'SELECT count(*) FROM catalogo."InventarioEnsayo"')" = 0
sql -c 'CREATE ROLE cj_lector; GRANT USAGE ON SCHEMA catalogo TO cj_lector; GRANT SELECT ON catalogo."PiezaPublica" TO cj_lector'
sql < tests/inventario.sql

# Mantener abierta la primera transacción hasta observar que la segunda espera un lock.
mkfifo "$tmp/primera.sql"
sql < "$tmp/primera.sql" > "$tmp/primera.out" 2>&1 &
primera=$!
exec 3>"$tmp/primera.sql"
printf '%s\n' "SET application_name = 'cj063_primera'; BEGIN;" \
  "SELECT disponibles FROM catalogo.mover_inventario_ensayo('ENS001','retencion',1);" >&3
esperar "SELECT EXISTS (SELECT FROM pg_stat_activity WHERE application_name='cj063_primera' AND state='idle in transaction')"
sql > "$tmp/segunda.out" 2>&1 <<'SQL' &
SET application_name = 'cj063_segunda';
SET statement_timeout = '25s';
\set VERBOSITY verbose
SELECT * FROM catalogo.mover_inventario_ensayo('ENS001','retencion',1);
SQL
segunda=$!
esperar "SELECT EXISTS (SELECT FROM pg_stat_activity s JOIN pg_stat_activity p ON p.pid=ANY(pg_blocking_pids(s.pid)) WHERE s.application_name='cj063_segunda' AND p.application_name='cj063_primera')"
printf '%s\n' 'COMMIT;' >&3
exec 3>&-
wait "$primera" || { cat "$tmp/primera.out"; exit 1; }
test "$(cat "$tmp/primera.out")" = 0
if wait "$segunda"; then echo 'Dos operaciones tomaron la última unidad' >&2; exit 1; fi
grep -q '23514: ' "$tmp/segunda.out"
estado() { sql -c "SELECT existencia, reservadas, existencia-reservadas, (SELECT count(*) FROM catalogo.\"MovimientoInventarioEnsayo\") FROM catalogo.\"InventarioEnsayo\" WHERE variante='ENS001'"; }
test "$(estado)" = '1|1|0|2'
docker_local restart "$contenedor" >/dev/null
listo
test "$(estado)" = '1|1|0|2'
test "$(sql -c "SELECT disponibles FROM catalogo.mover_inventario_ensayo('ENS001','liberacion',1)")" = 1
test "$(estado)" = '1|0|1|3'
echo 'OK: catálogo, aislamiento, última unidad concurrente, reinicio y liberación.'
