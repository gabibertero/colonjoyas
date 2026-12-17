#!/bin/sh
# Se ejecuta en el contenedor de pruebas, solo en la copia temporal.
set -eu
export PGUSER=postgres PGDATABASE=$1
case "$PGDATABASE" in *[!a-z0-9_]*) exit 2 ;; esac
printf '%s\n' "$PGDATABASE" | grep -Eq '^cj055_[a-f0-9]{12}_restaurada$'
psql -Xq -v ON_ERROR_STOP=1 -c "UPDATE catalogo.\"Producto\" SET estado='borrador'"
# A valida la publicación antes de confirmar y mantiene el bloqueo.
PGAPPNAME="$PGDATABASE" psql -Xq -v ON_ERROR_STOP=1 <<'SQL' &
BEGIN;
UPDATE catalogo."Producto" SET estado='publicado';
SET CONSTRAINTS ALL IMMEDIATE;
SELECT pg_sleep(3);
COMMIT;
SQL
pid=$!
for i in $(seq 1 40); do
  lista=$(psql -XAtc "SELECT count(*) FROM pg_stat_activity WHERE application_name='$PGDATABASE' AND wait_event='PgSleep'")
  if [ "$lista" = 1 ]; then break; fi
  sleep 0.1
done
test "$lista" = 1
# B debe esperar y luego rechazar la eliminación con la regla de publicación.
if salida=$(psql -X -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -c 'DELETE FROM catalogo."Imagen"' 2>&1); then
  echo 'La segunda sesión pudo eliminar la última imagen' >&2; exit 1
fi
wait "$pid"
printf '%s\n' "$salida" | grep -q '23514.*Producto publicado'
echo 'OK: publicación y eliminación concurrentes.'
