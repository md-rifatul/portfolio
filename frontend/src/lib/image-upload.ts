const MAX_IMAGE_EDGE = 2560;
const WEBP_QUALITY = 0.82;
const IMAGE_EXTENSION = /\.(?:avif|bmp|gif|heic|heif|ico|jpe?g|png|svg|tiff?|webp)$/i;

/** Reduce upload bandwidth when the browser can decode the photo. The API
 * remains responsible for validating and converting every stored image. */
export async function prepareImageUpload(file: File): Promise<File> {
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) return file;
  if (!file.type.startsWith("image/") && !IMAGE_EXTENSION.test(file.name)) return file;
  if (typeof document === "undefined" || typeof createImageBitmap !== "function") return file;

  let bitmap: ImageBitmap | undefined;
  let canvas: HTMLCanvasElement | undefined;
  try {
    // Apply EXIF orientation before resizing; the new WebP has no rotation tag.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    if (!bitmap.width || !bitmap.height) return file;

    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
    if (file.type === "image/webp" && scale === 1 && file.size <= 1024 * 1024) return file;
    canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const webp = await new Promise<Blob | null>(resolve => canvas!.toBlob(resolve, "image/webp", WEBP_QUALITY));
    // Browsers without a WebP encoder can silently return PNG instead.
    if (!webp || webp.type !== "image/webp") return file;
    if (file.type === "image/webp" && scale === 1 && webp.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([webp], `${baseName}.webp`, { type: "image/webp", lastModified: file.lastModified });
  } catch {
    // HEIC/TIFF and other codecs may not be supported by this browser. Let the
    // upload endpoint decode the original rather than blocking a valid photo.
    return file;
  } finally {
    bitmap?.close();
    if (canvas) { canvas.width = 0; canvas.height = 0; }
  }
}
