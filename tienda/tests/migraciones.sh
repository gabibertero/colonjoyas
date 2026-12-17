#!/bin/sh
# Ensayo aislado en PostgreSQL de Docker Desktop. No usa las bases de desarrollo.
set -eu
cd "$(dirname "$0")/.."
test "$(docker context show)" = desktop-linux
test -z "${DOCKER_HOST-}"
id=$(./entorno test ps -q db)
test -n "$id"
test "$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' "$id")" = colon-test
db() { ./entorno test exec -T db "$@"; }
sql() {
  base=$1; shift
  db psql -XqAt -v ON_ERROR_STOP=1 -U postgres -d "$base" "$@"
}
prefijo="cj055_$(openssl rand -hex 6)"
vacia=${prefijo}_vacia
copia=${prefijo}_copia
restaurada=${prefijo}_restaurada
echo "Ensayo temporal: $prefijo"
./entorno test build migrar
db createdb -U postgres "$vacia"
db createdb -U postgres "$copia"
db createdb -U postgres "$restaurada"
./migrar test deploy "$vacia"
clasificacion='SELECT (SELECT count(*) FROM catalogo."Categoria"), (SELECT count(*) FROM catalogo."Subcategoria"), (SELECT count(*) FROM catalogo."Material")'
test "$(sql "$vacia" -c "$clasificacion")" = '9|2|3'
# Copia con información previa independiente del catálogo.
sql "$copia" -c "CREATE TABLE public.testigo (id integer PRIMARY KEY); INSERT INTO public.testigo VALUES (55)"
db pg_dump -U postgres -Fc -d "$copia" -f "/tmp/$prefijo.pre"
db pg_restore -U postgres -e -d "$restaurada" "/tmp/$prefijo.pre"
./migrar test deploy "$restaurada"
test "$(sql "$restaurada" -c 'SELECT id FROM public.testigo')" = 55
sql "$restaurada" < tests/catalogo-db.sql
db sh -s -- "$restaurada" < tests/publicacion.sh
./migrar test deploy "$restaurada"
./migrar test status "$restaurada"
# Recuperar catálogo poblado en la otra base, conservando su tabla testigo.
db pg_dump -U postgres -Fc -n catalogo -d "$restaurada" -f "/tmp/$prefijo.post"
db pg_restore -U postgres -e -d "$copia" "/tmp/$prefijo.post"
./migrar test status "$copia"
for base in "$restaurada" "$copia"; do
  test "$(sql "$base" -c "$clasificacion")" = '9|2|3'
  test "$(sql "$base" -c 'SELECT id FROM public.testigo')" = 55
  test "$(sql "$base" -c 'SELECT p.estado,v.codigo,v."precioCentavos",v.disponibilidad,i.ruta FROM catalogo."Producto" p JOIN catalogo."Variante" v ON p.codigo=v.producto JOIN catalogo."Imagen" i ON v.codigo=i.variante')" = 'publicado|ENS001|0|por_encargo|/prueba.jpg'
done
# Limpiar exclusivamente los objetos temporales creados por esta ejecución exitosa.
for base in "$vacia" "$copia" "$restaurada"; do db dropdb -U postgres "$base"; done
db rm "/tmp/$prefijo.pre" "/tmp/$prefijo.post"
echo 'OK: base vacía, copia previa, restricciones, reaplicación y restauración.'
