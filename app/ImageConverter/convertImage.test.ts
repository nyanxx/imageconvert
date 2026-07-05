import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPreviewCanvas, imageConvert } from "./convertImage";
import { FORMAT_TO_MIME } from "./formatTo";
import { ImageFormat } from "./types";

function makeFile(name: string, type: string): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type });
}

describe("imageConvert", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("names the output file with the target format's extension", async () => {
    const file = makeFile("photo.png", "image/png");
    const outputBlob = new Blob(["fake"], { type: "image/jpeg" });

    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);

    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(
      (callback) => callback!(outputBlob),
    );

    const originalImage = global.Image;
    // @ts-expect-error simplified stub for jsdom test environment
    global.Image = class {
      onload: (() => void) | null = null;
      set src(_value: string) {
        this.onload?.();
      }
    };

    try {
      const result = await imageConvert({
        file,
        convertTo: "jpeg",
        quality: 0.8,
        createAnchorTag: true,
      });

      expect(result.anchorTag?.download).toBe("photo.jpg");
      expect(result.blob).toBe(outputBlob);
    } finally {
      global.Image = originalImage;
    }
  });

  it("rejects when the file fails image validation", async () => {
    const file = makeFile("notes.txt", "text/plain");

    await expect(
      imageConvert({
        file,
        convertTo: "webp",
        quality: 0.8,
        createAnchorTag: false,
      }),
    ).rejects.toThrow(/Invalid file type/);
  });

  it.each<ImageFormat>(["jpeg", "png", "gif", "webp", "avif", "bmp"])(
    "passes the correct mime type to canvas.toBlob for %s",
    async (format) => {
      const file = makeFile("photo.png", "image/png");
      const outputBlob = new Blob(["fake"], { type: FORMAT_TO_MIME[format] });

      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
        drawImage: vi.fn(),
      } as unknown as CanvasRenderingContext2D);

      const toBlobSpy = vi
        .spyOn(HTMLCanvasElement.prototype, "toBlob")
        .mockImplementation((callback) => callback!(outputBlob));

      const originalImage = global.Image;
      // @ts-expect-error simplified stub for jsdom test environment
      global.Image = class {
        onload: (() => void) | null = null;
        set src(_value: string) {
          this.onload?.();
        }
      };

      try {
        await imageConvert({
          file,
          convertTo: format,
          quality: 0.8,
          createAnchorTag: false,
        });

        expect(toBlobSpy).toHaveBeenCalledWith(
          expect.any(Function),
          FORMAT_TO_MIME[format],
          0.8,
        );
      } finally {
        global.Image = originalImage;
      }
    },
  );
});

describe("createPreviewCanvas", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("leaves small images unscaled", () => {
    const image = { naturalWidth: 400, naturalHeight: 200 } as HTMLImageElement;
    const canvas = createPreviewCanvas(image, 800);
    expect(canvas.width).toBe(400);
    expect(canvas.height).toBe(200);
  });

  it("scales down large images to fit maxDimension on the longest edge", () => {
    const image = { naturalWidth: 1600, naturalHeight: 800 } as HTMLImageElement;
    const canvas = createPreviewCanvas(image, 800);
    expect(canvas.width).toBe(800);
    expect(canvas.height).toBe(400);
  });

  it("scales based on the tallest edge for portrait images", () => {
    const image = { naturalWidth: 500, naturalHeight: 2000 } as HTMLImageElement;
    const canvas = createPreviewCanvas(image, 400);
    expect(canvas.height).toBe(400);
    expect(canvas.width).toBe(100);
  });
});
