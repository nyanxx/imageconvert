export type ImageMimeType =
  | "image/jpeg"
  | "image/png"
  | "image/gif"
  | "image/webp"
  | "image/avif"
  | "image/bmp";

export type ImageFormat = "jpeg" | "png" | "gif" | "webp" | "avif" | "bmp";

export type ConvertedResult = {
  url: string;
  blob: Blob;
  filename: string;
};

export type ConvertibleItem = {
  id: string;
  /**
   * The source file, kept as-is (never mutated). Reserved extension point:
   * a future standalone crop/resize/text-overlay tool can slot in as a
   * transform step that produces a new `File`/blob here before it reaches
   * `imageConvert`, without requiring changes to this shape.
   */
  file: File;
  previewUrl: string;
  status: "idle" | "converting" | "done" | "error";
  errorMsg?: string;
  result?: ConvertedResult;
  customName?: string;
};
