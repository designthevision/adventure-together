import { describe, expect, it } from "vitest";
import { QUESTIONS, questionsForDate } from "@/lib/questions";

describe("questionsForDate", () => {
  it("returns 3 questions from the bank", () => {
    const questions = questionsForDate("2026-03-04");
    expect(questions).toHaveLength(3);
    for (const question of questions) {
      expect(QUESTIONS.some((item) => item.key === question.key)).toBe(true);
    }
  });

  it("is deterministic for the same date", () => {
    expect(questionsForDate("2026-03-04")).toEqual(questionsForDate("2026-03-04"));
  });

  it("rotates across consecutive dates", () => {
    const first = questionsForDate("2026-03-04").map((item) => item.key);
    const second = questionsForDate("2026-03-05").map((item) => item.key);
    expect(second).not.toEqual(first);
  });

  it("covers the full bank over a short stretch of days", () => {
    const seen = new Set<string>();
    for (let day = 1; day <= 8; day += 1) {
      const date = `2026-03-${String(day).padStart(2, "0")}`;
      for (const question of questionsForDate(date)) {
        seen.add(question.key);
      }
    }
    expect(seen.size).toBe(QUESTIONS.length);
  });
});
