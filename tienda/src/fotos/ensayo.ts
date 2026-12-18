import sharp from "sharp";

const maxBytes = 5 * 1024 * 1024;
const maxSide = 4096;
const signatures = {
  "image/jpeg": Buffer.from([0xff, 0xd8, 0xff]),
  "image/png": Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
};
type ImageType = keyof typeof signatures;

export class PhotoError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

export type TrialPhoto = {
  original: Buffer;
  originalType: ImageType;
  derivative: Buffer;
};

async function readPhoto(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new PhotoError(422, "Falta una imagen");
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  let expired = false;
  const cancel = () => { void reader.cancel().catch(() => {}); };
  const deadline = setTimeout(() => { expired = true; cancel(); }, 8000);
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (expired) throw new PhotoError(408, "Se agotó el tiempo de carga");
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        cancel();
        throw new PhotoError(413, "La imagen supera 5 MiB");
      }
      chunks.push(value);
    }
  } finally {
    clearTimeout(deadline);
    reader.releaseLock();
  }
  return Buffer.concat(chunks, bytes);
}

export async function processTrialPhoto(request: Request): Promise<TrialPhoto> {
  const type = request.headers.get("content-type");
  if (type !== "image/jpeg" && type !== "image/png") {
    throw new PhotoError(415, "Solo se admite JPEG o PNG");
  }
  if (Number(request.headers.get("content-length")) > maxBytes) {
    throw new PhotoError(413, "La imagen supera 5 MiB");
  }
  const original = await readPhoto(request);
  const magic = signatures[type];
  if (!original.subarray(0, magic.length).equals(magic)) {
    throw new PhotoError(415, "El contenido no coincide con el tipo indicado");
  }
  try {
    const image = sharp(original, { failOn: "warning", limitInputPixels: maxSide ** 2 });
    const metadata = await image.metadata();
    if (metadata.format !== (type === "image/jpeg" ? "jpeg" : "png") || !metadata.width || !metadata.height
      || metadata.width > maxSide || metadata.height > maxSide || (metadata.pages ?? 1) !== 1) {
      throw new Error("Unsupported image");
    }
    // Re-encode pixels, without copying EXIF, GPS, XMP or other embedded metadata.
    const derivative = await image.autoOrient().resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 }).timeout({ seconds: 3 }).toBuffer();
    return { original, originalType: type, derivative };
  } catch {
    throw new PhotoError(422, "La imagen es inválida o supera las dimensiones permitidas");
  }
}
