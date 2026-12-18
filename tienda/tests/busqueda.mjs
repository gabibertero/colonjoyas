import assert from "node:assert/strict";
import { buscarPiezas } from "../src/catalogo/busqueda.ts";
import muestra from "../muestra/piezas.json" with { type: "json" };

const piezas = muestra.flatMap(p => p.variantes.map(v => ({ ...p, ...v })));
const codigos = texto => piezas.filter(buscarPiezas(texto)).map(p => p.codigo).sort();
assert.equal(codigos("").length, 33);
for (const texto of ["Cadena de plata", "cadenas de plata", "CÁDENA de PLATA", "CJ-014"])
  assert.deepEqual(codigos(texto), ["CJCA002"]);
assert.equal(buscarPiezas("cadena")({ nombre: "Pasacadena", categoria: "Dijes" }), false);
assert.deepEqual(codigos("cruces"), ["CJD007", "CJD008", "CJD009"]);
assert.deepEqual(codigos("medallas"), ["CJD004", "CJD005", "CJD006"]);
assert.deepEqual(codigos("plata y oro"), piezas.filter(p => p.material === "Plata y oro").map(p => p.codigo).sort());
for (const p of piezas) {
  assert.deepEqual(codigos(p.codigo), [p.codigo]);
  assert.deepEqual(codigos(p.anterior), [p.codigo]);
}
