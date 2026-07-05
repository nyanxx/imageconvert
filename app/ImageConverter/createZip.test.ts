import { describe, expect, it } from "vitest";
import { createZipFromResults, resolveZipEntryNames } from "./createZip";

describe("resolveZipEntryNames", () => {
  it("keeps unique filenames unchanged", () => {
    const names = resolveZipEntryNames([
      { filename: "a.webp", blob: new Blob() },
      { filename: "b.webp", blob: new Blob() },
    ]);
    expect(names).toEqual(["a.webp", "b.webp"]);
  });

  it("dedupes colliding filenames with a numeric suffix", () => {
    const names = resolveZipEntryNames([
      { filename: "photo.webp", blob: new Blob() },
      { filename: "photo.webp", blob: new Blob() },
      { filename: "photo.webp", blob: new Blob() },
    ]);
    expect(names).toEqual(["photo.webp", "photo (1).webp", "photo (2).webp"]);
  });

  it("handles filenames without an extension", () => {
    const names = resolveZipEntryNames([
      { filename: "photo", blob: new Blob() },
      { filename: "photo", blob: new Blob() },
    ]);
    expect(names).toEqual(["photo", "photo (1)"]);
  });
});

describe("createZipFromResults", () => {
  it("returns a zip Blob containing all entries", async () => {
    const blob = await createZipFromResults([
      { filename: "a.webp", blob: new Blob(["a"]) },
      { filename: "b.webp", blob: new Blob(["b"]) },
    ]);
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.size).toBeGreaterThan(0);
  });
});
