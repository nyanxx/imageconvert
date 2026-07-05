import { downloadZip } from "client-zip";

export type ZipEntryInput = {
  filename: string;
  blob: Blob;
};

/**
 * Dedupes filenames within a zip so e.g. two items named "photo.webp" become
 * "photo.webp" and "photo (1).webp" instead of one silently overwriting the other.
 */
export function resolveZipEntryNames(entries: ZipEntryInput[]): string[] {
  const seen = new Map<string, number>();
  return entries.map(({ filename }) => {
    const count = seen.get(filename) ?? 0;
    seen.set(filename, count + 1);
    if (count === 0) return filename;

    const dotIndex = filename.lastIndexOf(".");
    const base = dotIndex === -1 ? filename : filename.slice(0, dotIndex);
    const extension = dotIndex === -1 ? "" : filename.slice(dotIndex);
    return `${base} (${count})${extension}`;
  });
}

export async function createZipFromResults(
  entries: ZipEntryInput[],
): Promise<Blob> {
  const names = resolveZipEntryNames(entries);
  const files = entries.map((entry, index) => ({
    name: names[index],
    input: entry.blob,
  }));
  const response = downloadZip(files);
  return response.blob();
}
