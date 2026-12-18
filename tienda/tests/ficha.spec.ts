import { test, expect } from "@playwright/test";

test("medida en memoria y consulta sin tabla de talles", async ({ page }) => {
  const errores: string[] = [];
  page.on("pageerror", error => errores.push(error.message));
  await page.setViewportSize({ width: 320, height: 840 });
  await page.goto("/marea");
  const abrir = page.getByRole("button", { name: "Guía de medidas" });
  const guia = page.getByRole("dialog", { name: "Guía de medidas" });
  const metodo = guia.getByLabel("Método");
  const medida = guia.getByLabel("Medida en mm");
  const aviso = guia.getByRole("status");
  await abrir.click();
  for (const valor of ["17,8", "17.8", "17,85", "0,01", "999"]) {
    await medida.fill(valor);
    await expect(aviso).toHaveText(`Diámetro interior · ${valor.replace(".", ",")} mm`);
  }
  for (const valor of ["0", "-1", "17,8.2", "56 mm", "1e2"]) {
    await medida.fill(valor);
    await expect(medida).toHaveAttribute("aria-invalid", "true");
    await expect(aviso).toContainText("mayor que cero");
  }
  await metodo.selectOption("Contorno del dedo");
  await expect(medida).toHaveValue("");
  await medida.fill("56.125");
  await expect(aviso).toHaveText("Contorno del dedo · 56,125 mm");
  await expect(guia).toContainText("validar la tabla de talles");
  await page.keyboard.press("Tab");
  await expect(guia.getByRole("button", { name: "Consultar talle" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(guia).toBeHidden();
  const consulta = page.getByRole("dialog", { name: "Vista previa" });
  await expect(consulta).toContainText("elegir el talle");
  await expect(consulta).not.toContainText("56,125");
  await page.keyboard.press("Escape");
  await expect(abrir).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(medida).toHaveValue("");
  await expect(metodo).toHaveValue("Diámetro interior");
  expect(errores).toEqual([]);
});

for (const width of [320, 390, 768, 1440]) {
  for (const motion of ["reduce", "no-preference"] as const) {
    test(`${width}px · ${motion}`, async ({ page, baseURL }, info) => {
      const fallos: string[] = [];
      page.on("pageerror", error => fallos.push(error.message));
      page.on("console", m => { if (m.type() === "error") fallos.push(m.text()); });
      page.on("response", r => { if (r.status() >= 400) fallos.push(r.url()); });
      await page.route("**/*", route => {
        const url = new URL(route.request().url());
        if (url.origin === baseURL) return route.continue();
        fallos.push(url.href);
        return route.abort();
      });
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: motion });
      await page.goto("/marea");
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await expect(page.getByRole("heading", { name: "Anillo Marea" })).toBeVisible();
      await expect(page.getByText("Disponibilidad a confirmar")).toBeVisible();
      await expect(page.getByText("Ref. AN-01", { exact: true })).toBeVisible();
      await expect.poll(() => page.evaluate(() =>
        Array.from(document.images).every(i => i.naturalWidth > 0))).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      if (motion === "reduce") await page.screenshot({ path: info.outputPath("ficha.png"), fullPage: true });

      const boton = page.getByRole("button", { name: "Consultar por WhatsApp" });
      const modal = page.getByRole("dialog", { name: "Vista previa" });
      await expect(boton).toBeEnabled();
      await page.keyboard.press("Tab");
      await expect(page.getByRole("radio", { name: "No sé mi talle" })).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(page.getByText("Ref. AN-01-16")).toBeVisible();
      await expect(page.getByText("Disponibilidad a confirmar")).toBeVisible();
      await expect(page.getByText("$50.000 ARS")).toBeVisible();
      await page.keyboard.press("ArrowRight");
      await expect(page.getByText("Ref. AN-01-18")).toBeVisible();
      await page.keyboard.press("Tab");
      const abrirGuia = page.getByRole("button", { name: "Guía de medidas" });
      await expect(abrirGuia).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("dialog", { name: "Guía de medidas" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(abrirGuia).toBeFocused();
      await expect(page.getByRole("radio", { name: "18" })).toBeChecked();
      await page.keyboard.press("Tab");
      await expect(boton).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(modal).toContainText("AN-01-18");
      await expect(modal).toContainText("talle 18");
      expect(await modal.evaluate(el => getComputedStyle(el).animationName))
        .toBe(motion === "reduce" ? "none" : "mostrar");
      await page.keyboard.press("Escape");
      await expect(boton).toBeFocused();
      await expect(page.getByRole("radio", { name: "18" })).toBeChecked();
      await page.getByRole("radio", { name: "No sé mi talle" }).click();
      await boton.click();
      await expect(modal).toContainText("elegir el talle");
      await expect(modal).not.toContainText("AN-01-18");
      await modal.getByRole("button").click();
      await expect(modal).toBeHidden();
      expect(fallos).toEqual([]);
    });
  }
}
