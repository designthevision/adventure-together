import { ratingFace, ratingLabel } from "@/lib/ratings";
import { questionByKey } from "@/lib/questions";
import type { Rating } from "@/lib/db/schema";

export type PromptActivity = {
  date: string;
  title: string;
  note: string | null;
  rating: Rating;
  participants: string[];
  answers: { questionKey: string; answerText: string }[];
};

export function buildActivityPrompt(activities: PromptActivity[]): string {
  const lines: string[] = [
    "You are helping a parent plan warm, screen-light time with a child.",
    "Use the shared activity log below. Do not invent private details that are not listed.",
    "",
    "Please reply with:",
    "1. Five new activity ideas we could try together, mixed between easy repeats and small twists.",
    "2. Six fresh conversation questions that fit a 5-year-old, different from the ones already used.",
    "3. A short bedtime story (about 250-400 words) inspired by these activities, gentle and hopeful.",
    "",
    "Recent activities (last 14 days):",
  ];

  if (activities.length === 0) {
    lines.push("- No activities logged in the last 14 days.");
  } else {
    for (const activity of activities) {
      const who =
        activity.participants.length > 0
          ? activity.participants.join(", ")
          : "not recorded";
      lines.push(
        `- ${activity.date}: ${activity.title} with ${who}. Rating: ${ratingFace(activity.rating)} ${ratingLabel(activity.rating)}.`,
      );
      if (activity.note) {
        lines.push(`  Note: ${activity.note}`);
      }
      for (const answer of activity.answers) {
        const question = questionByKey(answer.questionKey)?.text ?? answer.questionKey;
        lines.push(`  Q: ${question}`);
        lines.push(`  A: ${answer.answerText}`);
      }
    }
  }

  lines.push("");
  lines.push(
    "Keep the tone kind and practical. Prefer ideas that work at home in the evening.",
  );

  return lines.join("\n");
}
