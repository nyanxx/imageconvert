/**
 * Runs `task` over `items` with at most `limit` in flight at once, to avoid
 * spiking memory when converting large batches (many canvases/blobs at
 * once). Each item's outcome is independent — one rejection doesn't stop
 * the others (callers are expected to catch inside `task` if needed).
 */
export async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  task: (item: T, index: number) => Promise<void>,
): Promise<void> {
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const index = cursor++;
      await task(items[index], index);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () =>
    worker(),
  );
  await Promise.all(workers);
}
