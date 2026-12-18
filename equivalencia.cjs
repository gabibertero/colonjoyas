// Comparación externa. El código de la tienda nunca importa el portfolio.
const assert = require("node:assert/strict");
const { chromium } = require("./tienda/node_modules/playwright");
const { readFileSync } = require("node:fs");
const datos = readFileSync("catalogo.js", "utf8").split("const items = ")[1];
const piezas = JSON.parse(datos.slice(0, datos.lastIndexOf("]") + 1));
assert.equal(new Set(piezas.map(p => p.code)).size, 33);

async function verificar(browser) {
  const pagina = await browser.newPage({ reducedMotion: "reduce" });
  pagina.setDefaultTimeout(4000);
  const errores = [];
  pagina.on("pageerror", e => errores.push(e.message));
  pagina.on("response", r => { if (r.status() >= 400) errores.push(r.url()); });
  await pagina.goto("http://127.0.0.1:3100/");
  const tarjetas = pagina.locator("[data-pieza]");
  const codigos = () => tarjetas.evaluateAll(lista => lista.map(t => t.dataset.pieza).sort());
  let combinaciones = 0;
  for (const categoria of new Set(piezas.map(p => p.kind))) {
    await pagina.getByLabel("Categoría").selectOption(categoria);
    for (const material of ["Oro", "Plata", "Plata y oro"]) {
      await pagina.getByLabel("Material").selectOption(material);
      const esperadas = piezas.filter(p => p.kind === categoria && p.material === material);
      assert.deepEqual(await codigos(), esperadas.map(p => p.code).sort());
      combinaciones++;
    }
  }
  assert.equal(combinaciones, 27);
  await pagina.getByText("Limpiar filtros").click();
  for (let i = 0; i < 4; i++) await pagina.getByText("Ver más joyas").click();
  assert.deepEqual(await codigos(), piezas.map(p => p.code).sort());
  for (const p of piezas) {
    for (const consulta of [p.legacy, p.code.toLowerCase()]) {
      await pagina.getByRole("searchbox").fill(consulta);
      assert.deepEqual(await codigos(), [p.code]);
    }
    const tarjeta = await tarjetas.innerText();
    assert.doesNotMatch(tarjeta, /CJ[A-Z-]+\d{3}/);
    assert.ok(tarjeta.includes(p.name) && tarjeta.includes(p.material));
    await tarjetas.click();
    const ficha = pagina.locator(".ficha[open]");
    assert.equal(await ficha.locator("h2").first().innerText(), p.name);
    assert.ok((await ficha.innerText()).includes(p.desc), p.code);
    assert.equal(await ficha.locator(":scope > .aviso").last().innerText(), "Ref. " + p.code);
    const imagen = ficha.locator("img");
    assert.equal(await imagen.getAttribute("src"), "/muestra/" + p.code + ".jpg");
    await imagen.evaluate(i => i.decode());
    await ficha.getByText("Consultar por WhatsApp").click();
    assert.ok((await ficha.locator("dialog[open]").innerText()).includes("(" + p.code + ")"));
    await pagina.keyboard.press("Escape");
    await pagina.keyboard.press("Escape");
    assert.equal(await tarjetas.evaluate(t => t === document.activeElement), true);
  }
  assert.deepEqual(errores, []);
  console.log("OK · 27 filtros, 33 fichas, fotos y consultas, 66 búsquedas");
}
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try { await verificar(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
