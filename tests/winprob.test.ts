import { describe, expect, it } from "vitest";
import { winProbability } from "@/lib/engine/simulate";

describe("live win probability", () => {
  it("is never 100% while players are left, and is once they're done", () => {
    // Up 25 with one player each still to play (spreads ~9 each): high, but not certain.
    const p = winProbability({ mean: 125, sd: 9, left: 1 }, { mean: 100, sd: 9, left: 1 });
    expect(p).toBeGreaterThan(90);
    expect(p).toBeLessThan(99.5);
    expect(winProbability({ mean: 125, sd: 0.01, left: 0 }, { mean: 100, sd: 0.01, left: 0 })).toBe(100);
    // Pre-game (no live info): plain normal.
    expect(winProbability({ mean: 110, sd: 20 }, { mean: 100, sd: 20 })).toBeCloseTo(63.8, 0);
  });
});
