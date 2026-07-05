import { ImageFormat, ImageMimeType } from "./types";

export const FORMAT_TO_MIME: Record<ImageFormat, ImageMimeType> = {
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  bmp: "image/bmp",
};

export const FORMAT_TO_EXTENSIONS: Record<ImageFormat, string[]> = {
  jpeg: [".jpg", ".jpeg"],
  png: [".png"],
  gif: [".gif"],
  webp: [".webp"],
  avif: [".avif"],
  bmp: [".bmp"],
};

/**
 * Builds the output filename for a converted image, deriving the extension
 * from the target format. If `customName` is provided it replaces the base
 * name (without extension); otherwise the original file's base name is kept.
 */
export function buildOutputFilename(
  originalName: string,
  format: ImageFormat,
  customName?: string,
): string {
  const baseName =
    customName?.trim() ||
    originalName.split(".").slice(0, -1).join(".") ||
    originalName;
  const extension = FORMAT_TO_EXTENSIONS[format][0].replace(".", "");
  return `${baseName}.${extension}`;
}
