import { describe, expect, it } from "vitest";
import { calculateStreak, streakMessage } from "@/lib/streak";

describe("calculateStreak", () => {
  it("returns 0 when nothing is logged", () => {
    expect(calculateStreak([], "2026-03-10")).toBe(0);
  });

  it("counts consecutive days ending today", () => {
    expect(
      calculateStreak(["2026-03-08", "2026-03-09", "2026-03-10"], "2026-03-10"),
    ).toBe(3);
  });

  it("keeps yesterday's streak if today is not logged yet", () => {
    expect(calculateStreak(["2026-03-08", "2026-03-09"], "2026-03-10")).toBe(2);
  });

  it("breaks after a missed day", () => {
    expect(calculateStreak(["2026-03-07", "2026-03-09"], "2026-03-10")).toBe(1);
  });

  it("ignores duplicate dates", () => {
    expect(
      calculateStreak(["2026-03-10", "2026-03-10", "2026-03-09"], "2026-03-10"),
    ).toBe(2);
  });
});

describe("streakMessage", () => {
  it("stays gentle at zero", () => {
    expect(streakMessage(0)).toMatch(/fresh start/i);
  });
});
