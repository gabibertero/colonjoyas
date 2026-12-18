import { expect, test } from "@playwright/test";
import type { Cotizacion } from "../src/catalogo/carrito";

const api = "**/api/carrito?*";
test("dos talles, cantidades y revisión explícita del nuevo total", async ({ page }) => {
  const errores: string[] = [];
  page.on("pageerror", error => errores.push(error.message));
  await page.setViewportSize({ width: 320, height: 840 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/marea");
  const agregar = page.getByRole("button", { name: "Agregar al carrito de ensayo" });
  await page.getByRole("radio", { name: "16", exact: true }).check();
  await agregar.click();
  await page.getByRole("radio", { name: "18", exact: true }).check();
  await agregar.click();
  await agregar.click();
  await page.reload();
  await page.getByRole("button", { name: "Ver carrito de ensayo" }).click();
  const carrito = page.getByRole("dialog", { name: "Carrito de ensayo" });
  await expect(carrito.getByText("ARS 150.000,00", { exact: true })).toBeVisible();
  const dieciseis = carrito.getByRole("group", { name: "Anillo Marea · talle 16" });
  const dieciocho = carrito.getByRole("group", { name: "Anillo Marea · talle 18" });
  await expect(dieciseis.getByText("Cantidad: 1", { exact: true })).toBeVisible();
  await expect(dieciocho.getByText("Cantidad: 2", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("colon-carrito-ensayo-v1")!)))
    .toEqual([{ codigo: "AN-01-16", cantidad: 1 }, { codigo: "AN-01-18", cantidad: 2 }]);

  let modo = "cambio";
  await page.route(api, async route => {
    if (modo === "red") return route.abort();
    const respuesta = await route.fetch();
    const datos: Cotizacion = await respuesta.json();
    for (const linea of datos.lineas) {
      if (linea.codigo === "AN-01-18") linea.precioCentavos = 5000025;
      if (modo === "agotada" && linea.codigo === "AN-01-16") linea.estado = "sin-disponibilidad";
      linea.subtotalCentavos = linea.estado === "vigente" ? (linea.precioCentavos ?? 0) * linea.cantidad : 0;
    }
    datos.totalCentavos = datos.lineas.reduce((n, l) => n + l.subtotalCentavos, 0);
    await route.fulfill({ response: respuesta, json: datos });
  });
  await carrito.getByRole("button", { name: "Aceptar total de ensayo" }).click();
  await expect(carrito.getByText("ARS 150.000,50", { exact: true })).toBeVisible();
  await expect(dieciocho.getByText("Cambió el precio.")).toBeVisible();
  const aceptar = carrito.getByRole("button", { name: "Aceptar total actualizado" });
  await expect(aceptar).toBeEnabled();
  await expect(carrito.getByText("Total de ensayo aceptado. No se creó ningún pedido ni reserva.")).toHaveCount(0);

  modo = "red";
  await aceptar.click();
  await expect(carrito.getByText("No pudimos revalidar el carrito.")).toBeVisible();
  await expect(dieciocho.getByText("Cantidad: 2", { exact: true })).toBeVisible();
  await expect(aceptar).toBeDisabled();
  modo = "agotada";
  await carrito.getByRole("button", { name: "Reintentar" }).click();
  await expect(dieciseis.getByText("No hay disponibilidad para esta cantidad.")).toBeVisible();
  await expect(carrito.getByText("Subtotal de líneas disponibles: ARS 100.000,50")).toBeVisible();
  await expect(aceptar).toBeDisabled();
  const quitar = dieciseis.getByRole("button", { name: "Quitar talle 16" });
  await quitar.focus();
  await page.keyboard.press("Enter");
  await expect(carrito.getByRole("button", { name: "Cerrar carrito ×" })).toBeFocused();
  await dieciocho.getByRole("button", { name: "Restar una unidad del talle 18" }).click();
  await expect(carrito.getByText("ARS 50.000,25", { exact: true }).last()).toBeVisible();
  await carrito.getByRole("button", { name: /^Aceptar total/ }).click();
  await expect(carrito.getByText("Total de ensayo aceptado. No se creó ningún pedido ni reserva.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Ver carrito de ensayo" })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(errores).toEqual([]);
});

test("la cotización de ensayo valida la selección y limita la disponibilidad", async ({ request }) => {
  const consultar = (lineas: unknown) => request.get("/api/carrito", { params: { lineas: JSON.stringify(lineas) } });
  const valida = await consultar([{ codigo: "AN-01-18", cantidad: 3 }]);
  expect(valida.status()).toBe(200);
  expect(valida.headers()["cache-control"]).toBe("no-store");
  expect(await valida.json()).toMatchObject({ totalCentavos: 15000000, lineas: [{ estado: "vigente", precioCentavos: 5000000 }] });
  const sinStock = await consultar([{ codigo: "AN-01-18", cantidad: 4 }]);
  expect(await sinStock.json()).toMatchObject({ totalCentavos: 0, lineas: [{ estado: "sin-disponibilidad" }] });
  for (const lineas of [[{ codigo: "AN-01-18", cantidad: 1.5 }], [{ codigo: "AN-01-18", cantidad: 1 }, { codigo: "AN-01-18", cantidad: 2 }]]) {
    expect((await consultar(lineas)).status()).toBe(400);
  }
});
