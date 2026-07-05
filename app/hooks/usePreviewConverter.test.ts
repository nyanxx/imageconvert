import { renderHook } from "@testing-library/react";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePreviewConverter } from "./usePreviewConverter";

function makeFile(name: string, type: string): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type });
}

function mockCanvasConversion() {
  const outputBlob = new Blob(["fake"], { type: "image/webp" });
  const toBlobSpy = vi
    .spyOn(HTMLCanvasElement.prototype, "toBlob")
    .mockImplementation((callback) => callback!(outputBlob));

  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage: vi.fn(),
  } as unknown as CanvasRenderingContext2D);

  const originalImage = global.Image;
  // @ts-expect-error simplified stub for jsdom test environment
  global.Image = class {
    naturalWidth = 100;
    naturalHeight = 100;
    onload: (() => void) | null = null;
    set src(_value: string) {
      this.onload?.();
    }
  };

  return {
    toBlobSpy,
    restore: () => {
      global.Image = originalImage;
    },
  };
}

describe("usePreviewConverter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("coalesces rapid quality changes into a single conversion call", async () => {
    const { toBlobSpy, restore } = mockCanvasConversion();
    const file = makeFile("a.png", "image/png");

    const { rerender } = renderHook(
      ({ quality }) =>
        usePreviewConverter({ file, format: "webp", quality }),
      { initialProps: { quality: 0.5 } },
    );

    rerender({ quality: 0.6 });
    rerender({ quality: 0.7 });
    rerender({ quality: 0.8 });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });

    expect(toBlobSpy).toHaveBeenCalledTimes(1);
    restore();
  });

  it("returns a preview URL once conversion settles", async () => {
    const { restore } = mockCanvasConversion();
    const file = makeFile("a.png", "image/png");

    const { result } = renderHook(() =>
      usePreviewConverter({ file, format: "webp", quality: 0.6 }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });

    expect(result.current.previewUrl).toBeDefined();
    restore();
  });
});
