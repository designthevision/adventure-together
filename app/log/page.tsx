import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { LocalDateInput } from "@/components/local-date-fields";
import { RatingPicker } from "@/components/rating-picker";
import { logActivity } from "@/app/actions";
import { requireUser } from "@/lib/auth-guard";
import { getToday } from "@/lib/today";
import { ensureSeedPerson, listPeople } from "@/lib/db/queries";

export default async function LogPage() {
  await requireUser();
  await ensureSeedPerson();
  const people = await listPeople();
  const today = await getToday();

  return (
    <AppShell current="/log">
      <h2 className="font-display text-3xl">Log an activity</h2>
      {people.length === 0 ? (
        <p className="rounded-3xl border border-line bg-paper-2 p-4 text-sm leading-6 text-muted">
          Add a person first, for example Kiddo.{" "}
          <Link href="/people" className="font-semibold text-teal">
            Go to People
          </Link>
        </p>
      ) : (
        <form action={logActivity} className="grid gap-4">
          <label className="grid gap-2 text-sm font-semibold">
            Title
            <input
              name="title"
              required
              maxLength={120}
              placeholder="Watched a show together"
              className="min-h-12 rounded-2xl border border-line bg-paper-2 px-3 text-base font-normal"
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold">
            Date
            <LocalDateInput defaultValue={today} />
          </label>
          <fieldset className="grid gap-2">
            <legend className="text-sm font-semibold">Who was there?</legend>
            {people.map((person) => (
              <label
                key={person.id}
                className="flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-paper-2 px-3"
              >
                <input
                  type="checkbox"
                  name="participants"
                  value={person.id}
                  defaultChecked={person.isDefault}
                  className="size-5 accent-teal"
                />
                <span>{person.name}</span>
              </label>
            ))}
          </fieldset>
          <label className="grid gap-2 text-sm font-semibold">
            Note <span className="font-normal text-muted">(optional)</span>
            <input
              name="note"
              maxLength={160}
              placeholder="One line about tonight"
              className="min-h-12 rounded-2xl border border-line bg-paper-2 px-3 text-base font-normal"
            />
          </label>
          <RatingPicker />
          <button
            type="submit"
            className="min-h-12 rounded-2xl bg-teal px-4 text-base font-semibold text-white"
          >
            Save activity
          </button>
        </form>
      )}
    </AppShell>
  );
}
