import { FORMAT_TO_EXTENSIONS, FORMAT_TO_MIME } from "./formatTo";
import { ImageFormat, ImageMimeType } from "./types";

const isBrowser = typeof window !== "undefined";
// Note: SVG is intentionally excluded — it can contain scripts and poses XSS risk.
// Add "image/svg+xml" only if you sanitize SVGs before serving them.

const DEFAULT_FORMATS: ImageFormat[] = [
  "jpeg",
  "png",
  "gif",
  "webp",
  "avif",
  "bmp",
];
const DEFAULT_MAX_SIZE_MB = 10;

interface IsImageOptions {
  /** Allowed image formats. Defaults to all supported formats. */
  only?: ImageFormat[];
  /** Max file size in MB. Defaults to 10MB. */
  maxSize?: number;
}

/**
 * Validates that a file is an image.
 * (Isomorphic Function)
 * Client-side: checks MIME type and extension only (UX convenience, not a security boundary).
 * Server-side: inspects magic bytes for reliable validation.
 *
 * @example
 * await isImage(file)                                  // defaults: all formats, 10MB
 * await isImage(file, { only: ["png", "jpeg"] })       // restrict formats
 * await isImage(file, { maxSize: 15 })                 // raise size limit
 * await isImage(file, { only: ["png"], maxSize: 5 })   // both
 */
export async function isImage(
  file: File,
  options: IsImageOptions = {},
): Promise<void> {
  const { only = DEFAULT_FORMATS, maxSize = DEFAULT_MAX_SIZE_MB } = options;

  if (!file) {
    throw new Error(`No File Found.`);
  }

  const maxSizeBytes = maxSize * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    throw new Error(`File exceeds the maximum allowed size of ${maxSize}MB.`);
  }

  const allowedMimes = only.map((fmt) => FORMAT_TO_MIME[fmt]);
  const allowedExtensions = only.flatMap((fmt) => FORMAT_TO_EXTENSIONS[fmt]);

  if (isBrowser) {
    isImageOnClient(file, allowedMimes, allowedExtensions);
  } else {
    await isImageOnServer(file, allowedMimes);
  }
}

/**
 * Client-side image check — fast, but not a security boundary.
 * MIME type and file extension are user-controlled and easily spoofed.
 */
function isImageOnClient(
  file: File,
  allowedMimes: ImageMimeType[],
  allowedExtensions: string[],
): void {
  const mimeType = file.type.toLowerCase();
  if (!allowedMimes.includes(mimeType as ImageMimeType)) {
    throw new Error(
      `Invalid file type: ${file.type}. Allowed types: ${allowedMimes.join(", ")}.`,
    );
  }

  const fileName = file.name.toLowerCase();
  if (!allowedExtensions.some((ext) => fileName.endsWith(ext))) {
    throw new Error(
      `Invalid file extension. Allowed extensions: ${allowedExtensions.join(", ")}.`,
    );
  }
}

/**
 * Server-side image check — validates magic bytes, not just metadata.
 * This is the only check that should be treated as a security boundary.
 */
async function isImageOnServer(
  file: File,
  allowedMimes: ImageMimeType[],
): Promise<void> {
  const { fileTypeFromBuffer } = await import("file-type");

  const buffer = await file.arrayBuffer();
  const fileType = await fileTypeFromBuffer(buffer);

  if (!fileType) {
    throw new Error("Could not determine file type from content.");
  }

  if (!allowedMimes.includes(fileType.mime as ImageMimeType)) {
    throw new Error(
      `Invalid file content: detected ${fileType.mime}. Allowed types: ${allowedMimes.join(", ")}.`,
    );
  }
}
