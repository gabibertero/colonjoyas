import { expect, test } from "@playwright/test";
import { createHmac } from "node:crypto";
import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";
import sharp from "sharp";

const root = "/acceso-ensayo";
const file = process.env.CJ064_TEST_ACCOUNTS;
const photos = process.env.CJ065_LOCAL === "1";
test.skip(!file, "Requiere Keycloak y tienda aislados de CJ-064");

function otp(secret: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = secret.replace(/\s/g, "").replace(/=+$/, "").toUpperCase()
    .split("").map((char) => alphabet.indexOf(char).toString(2).padStart(5, "0")).join("");
  const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const mac = createHmac("sha1", key).update(counter).digest();
  return String((mac.readUInt32BE(mac[19] & 15) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

test("invitado: catálogo público, sin lectura, edición ni publicación privada", async ({ request, baseURL }) => {
  expect((await request.get("/marea")).ok()).toBeTruthy();
  expect((await request.get(root + "/pieza")).status()).toBe(401);
  for (const action of ["editar", "publicar"]) {
    expect((await request.post(root + "/" + action, {
      headers: { origin: baseURL! }, form: { nombre: "Cambio no autorizado" },
    })).status()).toBe(401);
  }
  if (photos) {
    expect((await request.get(root + "/foto/original")).status()).toBe(401);
    expect((await request.get(root + "/foto")).status()).toBe(404);
    expect((await request.post(root + "/foto", { headers: { origin: baseURL! } })).status()).toBe(401);
  } else {
    expect((await request.get(root + "/foto/original")).status()).toBe(404);
    expect((await request.get(root + "/foto")).status()).toBe(404);
  }
});

test("MFA, roles, recuperación, cierre y vencimiento", async ({ browser, baseURL, request }) => {
  test.setTimeout(150_000);
  const { admin, vendedor } = JSON.parse(readFileSync(file!, "utf8"));
  const factors = JSON.parse(readFileSync(join(dirname(file!), "segundo-factor.json"), "utf8"));
  const origin = baseURL!;
  const absolute = (action = "") => origin + root + action;
  const adminContext = await browser.newContext();
  const sellerContext = await browser.newContext();
  const owner = await adminContext.newPage();
  const seller = await sellerContext.newPage();
  owner.setDefaultTimeout(10_000);
  seller.setDefaultTimeout(10_000);
  async function credentials(page: typeof owner, name: string, password: string) {
    await page.goto(absolute());
    await page.getByRole("link", { name: "Iniciar sesión" }).click();
    await page.locator("#username").fill(name);
    await page.locator("#password").fill(password);
    await page.locator("#kc-login").click();
  }
  async function enrollRecovery(page: typeof owner, context: typeof adminContext, secret: string) {
    await expect(page.locator("#otp")).toBeVisible();
    expect((await context.request.get(absolute("/pieza"))).status()).toBe(401);
    await page.locator("#otp").fill(otp(secret));
    await page.locator("#kc-login").click();
    const items = page.locator("#kc-recovery-codes-list li");
    await expect(items.first()).toBeVisible();
    const codes = (await items.allTextContents())
      .map((entry) => entry.trim().replace(/^\d+:\s*/, ""));
    expect(codes.length).toBeGreaterThan(1);
    expect((await context.request.get(absolute("/pieza"))).status()).toBe(401);
    await page.locator("#kcRecoveryCodesConfirmationCheck").check();
    await page.locator("#saveRecoveryAuthnCodesBtn").click();
    await expect(page.getByRole("heading", { name: "Acceso de ensayo" })).toBeVisible();
    return codes;
  }
  async function recoveryForm() {
    await owner.getByText(/try another way/i).click();
    await owner.getByRole("button", { name: /recovery/i }).click();
    const prompt = (await owner.locator('label[for="recoveryCodeInput"]').textContent())!.trim();
    return Number(prompt.match(/\d+/)?.[0]) - 1;
  }
  const piece = (context: typeof adminContext) => context.request.get(absolute("/pieza"));
  const post = (context: typeof adminContext, action: string, form: Record<string, string> = {}, site = origin) =>
    context.request.post(absolute(action), { headers: { origin: site }, form, maxRedirects: 0 });
  try {
    await credentials(owner, "administracion", admin);
    const recoveries = await enrollRecovery(owner, adminContext, factors.admin);
    await credentials(seller, "vendedor", vendedor);
    await enrollRecovery(seller, sellerContext, factors.vendedor);
    expect((await piece(sellerContext)).status()).toBe(200);
    expect((await post(sellerContext, "/editar", { nombre: "No permitido" })).status()).toBe(403);
    expect((await post(sellerContext, "/publicar")).status()).toBe(403);
    expect(await (await piece(adminContext)).json()).toEqual({ nombre: "Anillo ficticio", publicado: false });
    expect((await post(adminContext, "/editar", { nombre: "Anillo de ensayo" }, "http://localhost:18064")).status()).toBe(403);
    expect((await post(adminContext, "/editar", { nombre: "Anillo de ensayo" })).status()).toBe(303);
    const upload = (context: typeof adminContext, data: Buffer, type = "image/jpeg", site = origin) =>
      context.request.post(absolute("/foto"), { headers: { origin: site, "content-type": type }, data });
    if (photos) {
      const source = sharp({ create: { width: 32, height: 24, channels: 3, background: "red" } });
      const jpeg = await source.clone().withExif({ IFD0: { Artist: "Test fixture" },
        IFD3: { GPSLatitudeRef: "N", GPSLatitude: "1/1 2/1 3/1" } }).jpeg().toBuffer();
      const png = await source.png().toBuffer();
      expect((await sharp(jpeg).metadata()).exif).toBeDefined();
      expect((await upload(sellerContext, jpeg)).status()).toBe(403);
      expect((await upload(adminContext, jpeg, "image/jpeg", "http://localhost:18064")).status()).toBe(403);
      expect((await upload(adminContext, png, "text/plain")).status()).toBe(415);
      expect((await upload(adminContext, png)).status()).toBe(415);
      expect((await upload(adminContext, jpeg.subarray(0, jpeg.length - 10))).status()).toBe(422);
      expect((await upload(adminContext, Buffer.alloc(5 * 1024 * 1024 + 1))).status()).toBe(413);
      const tooWide = await sharp({ create: { width: 4097, height: 1, channels: 3, background: "red" } })
        .png().toBuffer();
      expect((await upload(adminContext, tooWide, "image/png")).status()).toBe(422);
      expect((await adminContext.request.get(absolute("/foto/original"))).status()).toBe(404);
      expect((await upload(adminContext, jpeg)).status()).toBe(201);
      expect((await upload(adminContext, png, "image/png")).status()).toBe(409);
      expect((await sellerContext.request.get(absolute("/foto/original"))).status()).toBe(403);
      const original = await adminContext.request.get(absolute("/foto/original"));
      expect(original.status()).toBe(200);
      expect(original.headers()["content-disposition"]).toMatch(/^attachment/);
      expect(await original.body()).toEqual(jpeg);
      expect((await request.get(absolute("/foto"))).status()).toBe(404);
    }
    expect((await post(adminContext, "/publicar")).status()).toBe(303);
    if (photos) {
      const derivative = await request.get(absolute("/foto"));
      expect(derivative.status()).toBe(200);
      expect(derivative.headers()["content-type"]).toBe("image/webp");
      expect(derivative.headers()["cache-control"]).toBe("no-store");
      const metadata = await sharp(await derivative.body()).metadata();
      expect(metadata.format).toBe("webp");
      expect(metadata.exif).toBeUndefined();
      expect(metadata.xmp).toBeUndefined();
      expect((await request.get(absolute("/foto/original"))).status()).toBe(401);
    }
    expect(await (await piece(sellerContext)).json()).toEqual({ nombre: "Anillo de ensayo", publicado: true });
    const previous = await adminContext.cookies(absolute("/pieza"));
    await owner.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(owner.getByRole("link", { name: "Iniciar sesión" })).toBeVisible();
    await adminContext.addCookies(previous);
    expect((await piece(adminContext)).status()).toBe(401);

    await credentials(owner, "administracion", admin);
    const used = recoveries[await recoveryForm()];
    await owner.locator("#recoveryCodeInput").fill(used);
    await owner.locator("#kc-login").click();
    await expect(owner.getByRole("heading", { name: "Acceso de ensayo" })).toBeVisible();
    expect((await piece(adminContext)).status()).toBe(200);
    const expiring = (await adminContext.cookies(absolute("/pieza"))).find(({ name }) => name === "cj064_session")!;
    await expect.poll(async () => {
      // Keep presenting the same cookie; the application, not Chrome, must enforce expiry.
      await adminContext.addCookies([{ ...expiring, expires: Math.floor(Date.now() / 1000) + 90 }]);
      return (await piece(adminContext)).status();
    }, { timeout: 70_000, intervals: [2000] }).toBe(401);
    await credentials(owner, "administracion", admin);
    await recoveryForm();
    await owner.locator("#recoveryCodeInput").fill(used);
    await owner.locator("#kc-login").click();
    await expect(owner.getByText(/invalid recovery authentication code/i)).toBeVisible();
    expect((await piece(adminContext)).status()).toBe(401);
  } finally {
    await adminContext.close();
    await sellerContext.close();
  }
});
