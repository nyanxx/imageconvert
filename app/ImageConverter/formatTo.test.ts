import { describe, expect, it } from "vitest";
import {
  buildOutputFilename,
  FORMAT_TO_EXTENSIONS,
  FORMAT_TO_MIME,
} from "./formatTo";
import { ImageFormat } from "./types";

const FORMATS: ImageFormat[] = ["jpeg", "png", "gif", "webp", "avif", "bmp"];

describe("FORMAT_TO_MIME", () => {
  it("has a mime type for every supported format", () => {
    for (const format of FORMATS) {
      expect(FORMAT_TO_MIME[format]).toMatch(/^image\//);
    }
  });
});

describe("FORMAT_TO_EXTENSIONS", () => {
  it("has at least one extension for every supported format", () => {
    for (const format of FORMATS) {
      expect(FORMAT_TO_EXTENSIONS[format].length).toBeGreaterThan(0);
    }
  });

  it("prefixes every extension with a dot", () => {
    for (const format of FORMATS) {
      for (const ext of FORMAT_TO_EXTENSIONS[format]) {
        expect(ext.startsWith(".")).toBe(true);
      }
    }
  });
});

describe("buildOutputFilename", () => {
  it("derives the base name from the original filename by default", () => {
    expect(buildOutputFilename("photo.png", "jpeg")).toBe("photo.jpg");
  });

  it("uses a custom name when provided, ignoring the original extension", () => {
    expect(buildOutputFilename("photo.png", "webp", "vacation")).toBe(
      "vacation.webp",
    );
  });

  it("falls back to the original name when there is no extension to strip", () => {
    expect(buildOutputFilename("photo", "gif")).toBe("photo.gif");
  });

  it("ignores a blank custom name", () => {
    expect(buildOutputFilename("photo.png", "jpeg", "   ")).toBe("photo.jpg");
  });
});
