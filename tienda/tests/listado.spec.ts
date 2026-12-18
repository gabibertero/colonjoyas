import { test, expect } from "@playwright/test";

// La compilación autónoma de Marea carece de PostgreSQL.
test.skip(process.env.PROBAR_CATALOGO !== "1", "Requiere la muestra de colon-test");
for (const width of [320, 390, 768, 1440]) {
  for (const reducedMotion of ["reduce", "no-preference"] as const) {
    test(`Listado ${width} · ${reducedMotion}`, async ({ page }, info) => {
      const errores: string[] = [];
      page.on("pageerror", error => errores.push(error.message));
      page.on("response", r => { if (r.status() >= 400) errores.push(r.url()); });
      await page.setViewportSize({ width, height: 840 });
      await page.emulateMedia({ reducedMotion });
      await page.goto("/");
      const tarjetas = page.locator("[data-pieza]");
      await expect(tarjetas).toHaveCount(8);
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await page.screenshot({ path: info.outputPath("listado.png") });
      const buscar = page.getByRole("searchbox");
      await buscar.fill("inexistente");
      await expect(page.getByRole("status")).toContainText("No encontramos");
      await page.getByText("Limpiar filtros").click();
      await expect(tarjetas).toHaveCount(8);
      await buscar.fill("CJD003");
      await expect(tarjetas).toHaveCount(1);
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      await expect(tarjetas).toBeFocused();
      await page.keyboard.press("Enter");
      const ficha = page.locator(".ficha[open]");
      await expect(ficha).toContainText("Ref. CJD003");
      await expect(ficha.getByRole("button", { name: "Cerrar ficha" })).toBeFocused();
      expect(await ficha.evaluate(d => d.scrollWidth <= d.clientWidth)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const variante = ficha.getByLabel("Variante");
      await expect(variante).toHaveValue("CJD003");
      await page.keyboard.press("Tab");
      await expect(variante).toBeFocused();
      await variante.selectOption("CJD002");
      await expect(variante).toHaveValue("CJD002");
      await expect(ficha).toContainText("Ref. CJD002");
      await ficha.getByRole("button", { name: "Consultar por WhatsApp" }).click();
      await expect(ficha.getByRole("dialog", { name: "Vista previa" })).toContainText("de Plata (CJD002)");
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");
      await expect(tarjetas).toBeFocused();
      await expect(buscar).toHaveValue("CJD003");
      await page.keyboard.press("Enter");
      await expect(variante).toHaveValue("CJD003");
      if (reducedMotion === "reduce") await ficha.screenshot({ path: info.outputPath("ficha.png") });
      await page.keyboard.press("Escape");
      await buscar.fill("CJAN001");
      await tarjetas.click();
      await expect(ficha).toContainText("Ref. CJAN001");
      await expect(ficha.getByLabel("Variante")).toHaveCount(0);
      await expect(ficha).not.toContainText("Talle");
      expect(errores).toEqual([]);
    });
  }
}
