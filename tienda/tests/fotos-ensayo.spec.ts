import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { processTrialPhoto } from "../src/fotos/ensayo";

test("conserva el PNG privado y crea un derivado WebP que limita las dimensiones", async () => {
  const source = await sharp({ create: { width: 1600, height: 800, channels: 4, background: "transparent" } })
    .png().toBuffer();
  const request = new Request("http://localhost", { method: "POST", body: new Uint8Array(source),
    headers: { "content-type": "image/png" } });
  const result = await processTrialPhoto(request);
  expect(result.original).toEqual(source);
  expect(result.originalType).toBe("image/png");
  expect(await sharp(result.derivative).metadata()).toMatchObject({ width: 1200, height: 600, format: "webp" });
});

test("limita los bytes leídos aunque no se informe Content-Length", async () => {
  let stopped = false;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new Uint8Array(5 * 1024 * 1024));
      controller.enqueue(new Uint8Array(1));
    },
    cancel() { stopped = true; },
  });
  const init = { method: "POST", body, duplex: "half", headers: { "content-type": "image/png" } };
  const request = new Request("http://localhost", init);
  expect(request.headers.has("content-length")).toBe(false);
  await expect(processTrialPhoto(request)).rejects.toMatchObject({ status: 413 });
  expect(stopped).toBe(true);
});
