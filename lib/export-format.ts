import { ratingFace, ratingLabel } from "@/lib/ratings";
import { questionByKey } from "@/lib/questions";
import type { Rating } from "@/lib/db/schema";

export type ExportPerson = {
  id: string;
  name: string;
  isDefault: boolean;
};

export type ExportActivity = {
  id: string;
  title: string;
  date: string;
  note: string | null;
  rating: Rating;
  createdAt: string;
  participantIds: string[];
  answers: { questionKey: string; answerText: string }[];
};

export type ExportPayload = {
  exportedAt: string;
  people: ExportPerson[];
  activities: ExportActivity[];
};

export function toMarkdown(payload: ExportPayload): string {
  const peopleById = new Map(payload.people.map((person) => [person.id, person]));
  const lines = [
    "# Adventure Together export",
    "",
    `Exported at: ${payload.exportedAt}`,
    "",
    "## People",
    "",
  ];

  if (payload.people.length === 0) {
    lines.push("_None_");
  } else {
    for (const person of payload.people) {
      lines.push(
        `- ${person.name}${person.isDefault ? " (default)" : ""}`,
      );
    }
  }

  lines.push("", "## Activities", "");

  if (payload.activities.length === 0) {
    lines.push("_None_");
  } else {
    for (const activity of payload.activities) {
      const names = activity.participantIds
        .map((id) => peopleById.get(id)?.name ?? "Unknown")
        .join(", ");
      lines.push(`### ${activity.date}: ${activity.title}`);
      lines.push("");
      lines.push(`- Who: ${names || "not recorded"}`);
      lines.push(
        `- Rating: ${ratingFace(activity.rating)} ${ratingLabel(activity.rating)}`,
      );
      if (activity.note) {
        lines.push(`- Note: ${activity.note}`);
      }
      if (activity.answers.length > 0) {
        lines.push("- Answers:");
        for (const answer of activity.answers) {
          const question =
            questionByKey(answer.questionKey)?.text ?? answer.questionKey;
          lines.push(`  - ${question}`);
          lines.push(`    - ${answer.answerText}`);
        }
      }
      lines.push("");
    }
  }

  return lines.join("\n").trim() + "\n";
}
