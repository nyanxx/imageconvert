import { describe, expect, it } from "vitest";
import { isImage } from "./isImage";

function makeFile(
  name: string,
  type: string,
  sizeBytes: number = 100,
): File {
  const buffer = new Uint8Array(sizeBytes);
  return new File([buffer], name, { type });
}

describe("isImage (client)", () => {
  it("accepts a valid jpeg file", async () => {
    const file = makeFile("photo.jpg", "image/jpeg");
    await expect(isImage(file)).resolves.toBeUndefined();
  });

  it("rejects a missing file", async () => {
    await expect(isImage(undefined as unknown as File)).rejects.toThrow(
      "No File Found.",
    );
  });

  it("rejects a file over the max size", async () => {
    const file = makeFile("big.png", "image/png", 11 * 1024 * 1024);
    await expect(isImage(file, { maxSize: 10 })).rejects.toThrow(
      /maximum allowed size/,
    );
  });

  it("rejects a disallowed mime type", async () => {
    const file = makeFile("doc.pdf", "application/pdf");
    await expect(isImage(file)).rejects.toThrow(/Invalid file type/);
  });

  it("rejects a mismatched extension", async () => {
    const file = makeFile("photo.png", "image/jpeg");
    await expect(
      isImage(file, { only: ["jpeg"] }),
    ).rejects.toThrow(/Invalid file extension/);
  });

  it("respects the `only` option to restrict formats", async () => {
    const file = makeFile("photo.png", "image/png");
    await expect(isImage(file, { only: ["jpeg"] })).rejects.toThrow(
      /Invalid file type/,
    );
  });

  it("accepts newly supported avif and bmp files by default", async () => {
    await expect(
      isImage(makeFile("photo.avif", "image/avif")),
    ).resolves.toBeUndefined();
    await expect(
      isImage(makeFile("photo.bmp", "image/bmp")),
    ).resolves.toBeUndefined();
  });
});
