const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('../tienda/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  });
  try {
    for (const width of [320, 390, 768, 1440]) {
      for (const reducedMotion of ['reduce', 'no-preference']) {
        const context = await browser.newContext({ viewport: { width, height: 840 }, reducedMotion, offline: true });
        const page = await context.newPage();
        page.setDefaultTimeout(2500);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('request', request => {
          if (!request.url().startsWith('file:')) errors.push(request.url());
        });
        await page.goto(pathToFileURL(resolve(__dirname, 'mostrador.html')).href);
        const code = page.getByRole('textbox', { name: 'Código de variante' });
        await code.fill('ZZ-00');
        await code.press('Enter');
        assert.match(await page.getByRole('status').textContent(), /No encontramos/);
        assert.equal(await code.inputValue(), 'ZZ-00');
        await code.fill(' an-01-16 ');
        await code.press('Enter');
        const edit = page.getByRole('button', { name: 'Cambiar foto' });
        const photo = page.getByRole('img');
        assert.match(await photo.getAttribute('alt'), /toma general/);
        await photo.evaluate(img => img.decode());
        assert.ok(await photo.evaluate(img => img.naturalWidth > 0));
        await edit.focus();
        await edit.press('Enter');
        const dialog = page.getByRole('dialog');
        await dialog.getByRole('radio', { name: 'Recorte de detalle' }).check();
        await page.keyboard.press('Escape');
        assert.match(await photo.getAttribute('alt'), /toma general/);
        assert.equal(await edit.evaluate(el => el === document.activeElement), true);
        await edit.press('Space');
        await dialog.getByRole('radio', { name: 'Recorte de detalle' }).check();
        await dialog.getByRole('button', { name: 'Guardar en el ensayo' }).press('Enter');
        assert.match(await photo.getAttribute('alt'), /recorte de detalle/);
        assert.match(await page.getByRole('status').textContent(), /AN-01-16/);
        assert.equal(await edit.evaluate(el => el === document.activeElement), true);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await page.locator('body').evaluate(el => el.style.zoom = '2');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await page.getByLabel('Rol de ensayo').selectOption('vendedor');
        assert.equal(await edit.isVisible(), false);
        assert.match(await page.getByRole('status').textContent(), /Administración/);
        await code.fill('AN-01-18');
        await code.press('Enter');
        assert.match(await photo.getAttribute('alt'), /toma general/);
        await page.reload();
        await code.fill('AN-01-16');
        await code.press('Enter');
        assert.match(await photo.getAttribute('alt'), /toma general/);
        assert.deepEqual(errors, []);
        await context.close();
        console.log(`OK ${width}px / ${reducedMotion}`);
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
