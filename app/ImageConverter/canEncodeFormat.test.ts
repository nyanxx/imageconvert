import { afterEach, describe, expect, it, vi } from "vitest";
import { canEncodeFormat } from "./canEncodeFormat";

describe("canEncodeFormat", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves true when the canvas encodes the requested mime type", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(
      (callback, type) => callback!(new Blob([], { type: type as string })),
    );

    await expect(canEncodeFormat("image/webp")).resolves.toBe(true);
  });

  it("resolves false when the canvas falls back to a different mime type", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(
      (callback) => callback!(new Blob([], { type: "image/png" })),
    );

    await expect(canEncodeFormat("image/avif")).resolves.toBe(false);
  });
});
