import { ImageMimeType } from "./types";

const cache = new Map<ImageMimeType, Promise<boolean>>();

/**
 * Probes whether the current browser's canvas can actually encode a given
 * mime type. `canvas.toBlob` silently falls back to PNG for unsupported
 * formats instead of erroring, so this is the only reliable way to know.
 */
export function canEncodeFormat(mime: ImageMimeType): Promise<boolean> {
  const cached = cache.get(mime);
  if (cached) return cached;

  const probe = new Promise<boolean>((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    canvas.toBlob((blob) => resolve(!!blob && blob.type === mime), mime);
  });

  cache.set(mime, probe);
  return probe;
}
