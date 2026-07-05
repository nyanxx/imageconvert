import { buildOutputFilename, FORMAT_TO_MIME } from "./formatTo";
import { isImage } from "./isImage";
import { ImageFormat } from "./types";

type ImageConvertOptions = {
  file: File;
  convertTo: ImageFormat;
  quality: number;
  createAnchorTag: boolean;
  customName?: string;
};

type ImageConvertResult = {
  blob: Blob;
  anchorTag?: HTMLAnchorElement;
};

export async function imageConvert(
  opts: ImageConvertOptions,
): Promise<ImageConvertResult> {
  const { file, convertTo, quality, createAnchorTag = false, customName } = opts;

  await isImage(file);
  const CONVERT_TO_MIME = FORMAT_TO_MIME[convertTo];
  const FILE_NAME = buildOutputFilename(file.name, convertTo, customName);

  const dataUrl = await _fileToDataUrl(file);
  const image = await _loadImage(dataUrl);
  const canvas = _createCanvasFromImage(image);
  const canvasBlob = await _canvasToBlob(canvas, CONVERT_TO_MIME, quality);

  let anchorTag: undefined | HTMLAnchorElement;
  if (createAnchorTag) {
    anchorTag = _blobToAnchorTag(canvasBlob, FILE_NAME, convertTo);
  }

  return { blob: canvasBlob, anchorTag };
}

function _fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (!event?.target?.result) {
        reject(new Error("FileReader produced no result"));
        return;
      }
      resolve(event.target.result as string);
    };
    reader.onerror = () => reject(new Error("FileReader failed"));
    reader.readAsDataURL(file);
  });
}

function _loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image failed to load"));
    image.src = src;
  });
}

function _createCanvasFromImage(image: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Failed to get 2D canvas context");
  context.drawImage(image, 0, 0);
  return canvas;
}

/**
 * Canvas for live previews, optionally scaled down to `maxDimension`.
 * `imageConvertPreview` defaults to no scaling so preview byte sizes match
 * the full-resolution export; pass a smaller `maxDimension` explicitly for a
 * cheaper visual-only preview where exact size doesn't matter.
 */
export function createPreviewCanvas(
  image: HTMLImageElement,
  maxDimension: number,
): HTMLCanvasElement {
  const { naturalWidth, naturalHeight } = image;
  const scale = Math.min(
    1,
    maxDimension / Math.max(naturalWidth, naturalHeight),
  );
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Failed to get 2D canvas context");
  context.drawImage(image, 0, 0, width, height);
  return canvas;
}

type ImageConvertPreviewOptions = {
  file: File;
  convertTo: ImageFormat;
  quality: number;
  maxDimension?: number;
};

// No downscale by default — the live size estimate must match the byte size
// the full-resolution export path (`imageConvert`) would actually produce.
// Callers that want a cheaper, visual-only preview can pass a smaller value.
const NO_DOWNSCALE = Number.MAX_SAFE_INTEGER;

export async function imageConvertPreview(
  opts: ImageConvertPreviewOptions,
): Promise<Blob> {
  const { file, convertTo, quality, maxDimension = NO_DOWNSCALE } = opts;

  await isImage(file);
  const dataUrl = await _fileToDataUrl(file);
  const image = await _loadImage(dataUrl);
  const canvas = createPreviewCanvas(image, maxDimension);
  return _canvasToBlob(canvas, FORMAT_TO_MIME[convertTo], quality);
}

function _canvasToBlob(
  canvas: HTMLCanvasElement,
  blobType: string = "image/webp",
  quality: number = 0.8,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas toBlob failed"));
      },
      blobType,
      quality,
    );
  });
}

function _blobToAnchorTag(
  blob: Blob,
  filename: string,
  format: ImageFormat,
): HTMLAnchorElement {
  const url = URL.createObjectURL(blob);
  return _anchorTagCreation(url, filename, `Download ${format.toUpperCase()} Image`);
}

function _anchorTagCreation(
  url: string,
  filename: string,
  textContent: string = "Download File",
): HTMLAnchorElement {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.textContent = textContent;
  return link;
}
