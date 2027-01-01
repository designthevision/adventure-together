import { describe, expect, it } from "vitest";
import { buildActivityPrompt } from "@/lib/prompt";
import { toMarkdown } from "@/lib/export-format";

describe("buildActivityPrompt", () => {
  it("asks for ideas, questions, and a bedtime story", () => {
    const prompt = buildActivityPrompt([]);
    expect(prompt).toContain("Five new activity ideas");
    expect(prompt).toContain("fresh conversation questions");
    expect(prompt).toContain("bedtime story");
    expect(prompt).toContain("No activities logged");
  });

  it("includes ratings and answers from the log", () => {
    const prompt = buildActivityPrompt([
      {
        date: "2026-03-10",
        title: "Watched a show together",
        note: "Sat on the couch",
        rating: "great",
        participants: ["Kiddo"],
        answers: [
          {
            questionKey: "favorite",
            answerText: "The brave one",
          },
        ],
      },
    ]);

    expect(prompt).toContain("Watched a show together");
    expect(prompt).toContain("Kiddo");
    expect(prompt).toContain("🤩");
    expect(prompt).toContain("Who was your favorite today and why?");
    expect(prompt).toContain("The brave one");
    expect(prompt).toContain("Sat on the couch");
  });
});

describe("toMarkdown", () => {
  it("exports people and activities without extra private fields", () => {
    const markdown = toMarkdown({
      exportedAt: "2026-03-10T00:00:00.000Z",
      people: [{ id: "p1", name: "Kiddo", isDefault: true }],
      activities: [
        {
          id: "a1",
          title: "Built a fort",
          date: "2026-03-10",
          note: null,
          rating: "ok",
          createdAt: "2026-03-10T20:00:00.000Z",
          participantIds: ["p1"],
          answers: [],
        },
      ],
    });

    expect(markdown).toContain("Kiddo (default)");
    expect(markdown).toContain("Built a fort");
    expect(markdown).toContain("🙂");
  });
});
