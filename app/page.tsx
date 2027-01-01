import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { CopyPromptButton } from "@/components/copy-prompt-button";
import { TodayField } from "@/components/local-date-fields";
import { againTonight } from "@/app/actions";
import { requireUser } from "@/lib/auth-guard";
import { formatDisplayDate } from "@/lib/dates";
import { getToday } from "@/lib/today";
import {
  activityDates,
  ensureSeedPerson,
  getLastActivity,
  listActivities,
  listPeople,
} from "@/lib/db/queries";
import { ratingFace } from "@/lib/ratings";
import { calculateStreak, streakMessage } from "@/lib/streak";

export default async function HomePage() {
  await requireUser();
  await ensureSeedPerson();

  const today = await getToday();
  const [activities, dates, people, last] = await Promise.all([
    listActivities(),
    activityDates(),
    listPeople(),
    getLastActivity(),
  ]);
  const streak = calculateStreak(dates, today);

  return (
    <AppShell current="/">
      <section className="rounded-3xl border border-line bg-paper-2 p-4 shadow-sm">
        <p className="text-sm font-semibold text-teal">Streak</p>
        <p className="mt-1 font-display text-4xl">{streak}</p>
        <p className="mt-1 text-sm leading-6 text-muted">{streakMessage(streak)}</p>
      </section>

      {people.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-line bg-paper-2 p-4">
          <h2 className="font-display text-2xl">Add someone first</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Names stay in the database. Add the first person, for example Kiddo,
            then log tonight&apos;s activity.
          </p>
          <Link
            href="/people"
            className="mt-4 inline-flex min-h-12 items-center rounded-2xl bg-teal px-4 font-semibold text-white"
          >
            Add a person
          </Link>
        </section>
      ) : (
        <section className="grid gap-2">
          {last ? (
            <form action={againTonight}>
              <TodayField fallback={today} />
              <button
                type="submit"
                className="min-h-14 w-full rounded-2xl bg-teal px-4 text-lg font-semibold text-white"
              >
                Again tonight
              </button>
              <p className="mt-2 text-center text-sm text-muted">
                Repeats {last.title}
              </p>
            </form>
          ) : (
            <Link
              href="/log"
              className="flex min-h-14 items-center justify-center rounded-2xl bg-teal px-4 text-lg font-semibold text-white"
            >
              Log the first activity
            </Link>
          )}
          <CopyPromptButton />
        </section>
      )}

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-2xl">Timeline</h2>
          <Link href="/log" className="text-sm font-semibold text-teal">
            New
          </Link>
        </div>
        {activities.length === 0 ? (
          <p className="rounded-3xl border border-line bg-paper-2 p-4 text-sm text-muted">
            Nothing logged yet. After you watch or play together, tap Log.
          </p>
        ) : (
          <ol className="grid gap-3">
            {activities.map((activity) => (
              <li key={activity.id}>
                <Link
                  href={`/activities/${activity.id}`}
                  className="block rounded-3xl border border-line bg-paper-2 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {formatDisplayDate(activity.date)}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold">{activity.title}</h3>
                      <p className="mt-1 text-sm text-muted">
                        {activity.participants.map((person) => person.name).join(", ") ||
                          "No one listed"}
                      </p>
                    </div>
                    <span className="text-3xl" aria-label="Rating">
                      {ratingFace(activity.rating)}
                    </span>
                  </div>
                  {activity.note ? (
                    <p className="mt-2 text-sm leading-6 text-ink">{activity.note}</p>
                  ) : null}
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </AppShell>
  );
}
