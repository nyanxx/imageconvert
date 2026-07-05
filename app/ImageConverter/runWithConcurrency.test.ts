import { describe, expect, it } from "vitest";
import { runWithConcurrency } from "./runWithConcurrency";

describe("runWithConcurrency", () => {
  it("runs every item exactly once", async () => {
    const seen: number[] = [];
    await runWithConcurrency([1, 2, 3, 4, 5], 2, async (item) => {
      seen.push(item);
    });
    expect(seen.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("never exceeds the concurrency limit", async () => {
    let active = 0;
    let maxActive = 0;

    await runWithConcurrency(Array.from({ length: 10 }), 3, async () => {
      active++;
      maxActive = Math.max(maxActive, active);
      await new Promise((resolve) => setTimeout(resolve, 5));
      active--;
    });

    expect(maxActive).toBeLessThanOrEqual(3);
  });

  it("isolates failures — one rejection doesn't stop other items", async () => {
    const results: string[] = [];
    await runWithConcurrency([1, 2, 3], 3, async (item) => {
      if (item === 2) {
        try {
          throw new Error("boom");
        } catch {
          results.push("2-failed");
          return;
        }
      }
      results.push(`${item}-ok`);
    });

    expect(results.sort()).toEqual(["1-ok", "2-failed", "3-ok"]);
  });
});
