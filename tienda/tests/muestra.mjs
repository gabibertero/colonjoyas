import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { cargar, comprobarDestino } from '../muestra/importar.mjs';

const base = 'cj056_' + randomBytes(6).toString('hex');
const db = (...args) => execFileSync('./entorno', ['test','exec','-T','db',...args], {encoding:'utf8'}).trim();
const sql = consulta => db('psql','-XAt','-v','ON_ERROR_STOP=1','-U','postgres','-d',base,
  '-c','SET search_path=catalogo; ' + consulta).replace(/^SET\n/,'');
const muestra = JSON.parse(readFileSync(new URL('../muestra/piezas.json',import.meta.url)));
const resumen = () => sql(`SELECT
  (SELECT count(*) FROM "Referencia"), (SELECT count(*) FROM "Producto"),
  (SELECT count(*) FROM "Variante"), (SELECT count(*) FROM "Imagen")`);

assert.throws(() => cargar('prod','colon'), /no permitido/);
assert.throws(() => cargar('dev',base), /no permitido/);
assert.throws(() => cargar('test','cliente'), /no permitido/);
comprobarDestino('test', base);
console.log('Ensayo aislado:',base);
db('createdb','-U','postgres',base);
execFileSync('./migrar',['test','deploy',base],{stdio:'inherit'});

const invalida = structuredClone(muestra);
invalida.at(-1).variantes.at(-1).material = 'Material inexistente';
assert.throws(() => cargar('test',base,invalida), e => e.status === 3);
assert.equal(resumen(),'0|0|0|0');

sql(`INSERT INTO "Referencia" VALUES ('AJENO','producto');
  INSERT INTO "Producto" (codigo,nombre,descripcion,categoria,unidad)
  VALUES ('AJENO','Prueba','No modificar','Aros','par')`);
cargar('test',base);
const ids = sql('SELECT id,variante FROM "Imagen" ORDER BY id');
cargar('test',base);
assert.equal(sql('SELECT id,variante FROM "Imagen" ORDER BY id'),ids);
assert.equal(resumen(),'49|16|33|33'); // Incluye el borrador ajeno y su referencia
assert.equal(sql(`SELECT descripcion FROM "Producto" WHERE codigo='AJENO'`),'No modificar');
assert.equal(sql(`SELECT count(DISTINCT p.categoria),count(DISTINCT (p.categoria,v.material)),
  count(*) FILTER (WHERE p.categoria='Dijes'), count(*) FILTER (WHERE v.disponibilidad='por_encargo'),
  count(*) FILTER (WHERE v."precioCentavos" IS NULL AND v.talle IS NULL)
  FROM "Producto" p JOIN "Variante" v ON p.codigo=v.producto`),'9|27|9|3|33');
sql(`UPDATE "Variante" SET disponibilidad='agotada' WHERE codigo='CJD003'`);
assert.throws(() => cargar('test',base), e => e.status === 3);
assert.equal(sql(`SELECT disponibilidad FROM "Variante" WHERE codigo='CJD003'`),'agotada');
db('dropdb','-U','postgres',base);
console.log('OK: destinos, reversión, repetición, clasificación y preservación de datos ajenos.');
