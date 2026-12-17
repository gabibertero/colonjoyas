#!/bin/sh
# Solo para los proyectos locales de CJ-052. Recrea la base de PRUEBAS.
set -eu
cd "$(dirname "$0")/.."
sql() {
  ./entorno "$1" exec -T db psql -XAt -v ON_ERROR_STOP=1 -U postgres -d colon -c "$2"
}
aislado() {
  test "$(sql dev "SELECT to_regclass('public.cj052_prueba') IS NULL")" = t
}
test "$(docker context show)" = desktop-linux
before=$(./entorno test ps -q db)
dev=$(./entorno dev ps -q db)
test -n "$before" && test -n "$dev" || exit 1
test "$before" != "$dev"
for project in dev test; do
  id=$(./entorno "$project" ps -q db)
  test "$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' "$id")" = "colon-$project"
  test "$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/var/lib/postgresql/data"}}{{.Name}}{{end}}{{end}}' "$id")" = "colon-${project}_pgdata"
done
aislado
marker=$(openssl rand -hex 8)
sql test "CREATE TABLE IF NOT EXISTS public.cj052_prueba (id integer PRIMARY KEY, marca text NOT NULL);
INSERT INTO public.cj052_prueba VALUES (1, '$marker') ON CONFLICT (id) DO UPDATE SET marca = EXCLUDED.marca;"
./entorno test up -d --no-deps --force-recreate --wait db
after=$(./entorno test ps -q db)
test "$after" != "$before"
test "$(sql test 'SELECT marca FROM public.cj052_prueba WHERE id=1')" = "$marker"
aislado
test "$(./entorno dev ps -q db)" = "$dev"
echo 'Dato recuperado tras recrear PostgreSQL. Desarrollo sigue aislado.'
