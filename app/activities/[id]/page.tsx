import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { RatingPicker } from "@/components/rating-picker";
import { saveAnswer, saveRating } from "@/app/actions";
import { requireUser } from "@/lib/auth-guard";
import { formatDisplayDate } from "@/lib/dates";
import { getActivity } from "@/lib/db/queries";
import { questionsForDate } from "@/lib/questions";

export default async function ActivityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const activity = await getActivity(id);
  if (!activity) notFound();

  const questions = questionsForDate(activity.date);
  const answers = new Map(
    activity.answers.map((answer) => [answer.questionKey, answer.answerText]),
  );

  return (
    <AppShell current="/">
      <section className="rounded-3xl border border-line bg-paper-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {formatDisplayDate(activity.date)}
        </p>
        <h2 className="mt-1 font-display text-3xl">{activity.title}</h2>
        <p className="mt-2 text-sm text-muted">
          {activity.participants.map((person) => person.name).join(", ") ||
            "No one listed"}
        </p>
        {activity.note ? (
          <p className="mt-3 text-base leading-7">{activity.note}</p>
        ) : null}
      </section>

      <form action={saveRating} className="rounded-3xl border border-line bg-paper-2 p-4">
        <input type="hidden" name="activityId" value={activity.id} />
        <RatingPicker defaultValue={activity.rating} />
        <button
          type="submit"
          className="mt-3 min-h-12 w-full rounded-2xl border border-line bg-paper px-4 font-semibold"
        >
          Update rating
        </button>
      </form>

      <section className="grid gap-3">
        <h3 className="font-display text-2xl">Tonight&apos;s questions</h3>
        <p className="text-sm leading-6 text-muted">
          Three questions rotate by date. Answers are optional.
        </p>
        {questions.map((question) => (
          <form
            key={question.key}
            action={saveAnswer}
            className="rounded-3xl border border-line bg-paper-2 p-4"
          >
            <input type="hidden" name="activityId" value={activity.id} />
            <input type="hidden" name="questionKey" value={question.key} />
            <label className="grid gap-2 text-base font-semibold">
              {question.text}
              <textarea
                name="answerText"
                rows={3}
                maxLength={400}
                defaultValue={answers.get(question.key) ?? ""}
                placeholder="Optional short answer"
                className="rounded-2xl border border-line bg-paper px-3 py-2 text-base font-normal"
              />
            </label>
            <button
              type="submit"
              className="mt-3 min-h-11 rounded-2xl bg-teal px-4 text-sm font-semibold text-white"
            >
              Save answer
            </button>
          </form>
        ))}
      </section>
    </AppShell>
  );
}
