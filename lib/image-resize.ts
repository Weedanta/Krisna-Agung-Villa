export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // PRD P0-6: ≤ 8 MB per photo
export const MAX_PHOTOS = 30;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Downscales a photo in the browser (longest side ≤ maxDim) and re-encodes it as JPEG before upload. */
export async function resizeImage(file: File, maxDim = 2400, quality = 0.85): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode image"))), "image/jpeg", quality),
  );
  return { blob, width, height };
}
