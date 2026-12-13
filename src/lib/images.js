export const MAX_IMAGE_BYTES = 1_000_000;

const DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/;

/** Returns an error message, or null if `dataUrl` is an acceptable image ≤ 1 MB. */
export function validateImageDataUrl(dataUrl) {
  if (typeof dataUrl !== "string") return "Select an image first";
  const m = DATA_URL_RE.exec(dataUrl);
  if (!m) return "Only JPG, PNG, WEBP or GIF images are allowed";
  const bytes = Math.floor((m[2].length * 3) / 4);
  if (bytes > MAX_IMAGE_BYTES) return "File size must be 1 MB or smaller";
  return null;
}
