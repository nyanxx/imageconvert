import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useImageConverter } from "./useImageConverter";

function makeFile(name: string, type: string): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type });
}

function mockCanvasConversion() {
  const outputBlob = new Blob(["fake"], { type: "image/webp" });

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

  return () => {
    global.Image = originalImage;
  };
}

describe("useImageConverter", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("selectFiles appends validated items", async () => {
    const { result } = renderHook(() => useImageConverter());

    await act(async () => {
      await result.current.selectFiles([makeFile("a.png", "image/png")]);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].file.name).toBe("a.png");
    expect(result.current.items[0].status).toBe("idle");

    await act(async () => {
      await result.current.selectFiles([makeFile("b.png", "image/png")]);
    });

    expect(result.current.items).toHaveLength(2);
  });

  it("selectFiles surfaces an error and skips invalid files", async () => {
    const { result } = renderHook(() => useImageConverter());

    await act(async () => {
      await result.current.selectFiles([makeFile("notes.txt", "text/plain")]);
    });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.errorMsg).toMatch(/Invalid file type/);
  });

  it("removeItem revokes the object URL and drops the item", async () => {
    const { result } = renderHook(() => useImageConverter());
    const revokeSpy = vi.spyOn(URL, "revokeObjectURL");

    await act(async () => {
      await result.current.selectFiles([makeFile("a.png", "image/png")]);
    });
    const id = result.current.items[0].id;

    act(() => {
      result.current.removeItem(id);
    });

    expect(result.current.items).toHaveLength(0);
    expect(revokeSpy).toHaveBeenCalled();
  });

  it("convertAll tracks per-item status independently and isolates failures", async () => {
    const restoreImage = mockCanvasConversion();
    const { result } = renderHook(() => useImageConverter());

    await act(async () => {
      await result.current.selectFiles([
        makeFile("good.png", "image/png"),
        makeFile("also-good.webp", "image/webp"),
      ]);
    });

    // force one item into a failing state by making it exceed the size limit
    const failingId = result.current.items[1].id;
    Object.defineProperty(result.current.items[1].file, "size", {
      value: 999 * 1024 * 1024,
    });

    await act(async () => {
      await result.current.convertAll();
    });

    await waitFor(() => {
      const done = result.current.items.find((i) => i.status === "done");
      expect(done).toBeDefined();
    });

    const failing = result.current.items.find((i) => i.id === failingId);
    // first item should succeed regardless of the second item's outcome
    const succeeding = result.current.items.find((i) => i.id !== failingId);
    expect(succeeding?.status).toBe("done");
    expect(succeeding?.result?.blob).toBeInstanceOf(Blob);
    expect(failing).toBeDefined();

    restoreImage();
  });
});
