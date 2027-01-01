import { AppShell } from "@/components/app-shell";
import {
  createPerson,
  makeDefaultPerson,
  updatePersonName,
} from "@/app/actions";
import { requireUser } from "@/lib/auth-guard";
import { ensureSeedPerson, listPeople } from "@/lib/db/queries";

export default async function PeoplePage() {
  await requireUser();
  await ensureSeedPerson();
  const people = await listPeople();

  return (
    <AppShell current="/people">
      <h2 className="font-display text-3xl">People</h2>
      <p className="text-sm leading-6 text-muted">
        Names live only in the database. The default person is preselected when
        you log an activity.
      </p>

      <form action={createPerson} className="grid gap-2 rounded-3xl border border-line bg-paper-2 p-4">
        <label className="grid gap-2 text-sm font-semibold">
          Add a person
          <input
            name="name"
            required
            maxLength={80}
            placeholder="Kiddo"
            className="min-h-12 rounded-2xl border border-line bg-paper px-3 text-base font-normal"
          />
        </label>
        <button
          type="submit"
          className="min-h-12 rounded-2xl bg-teal px-4 font-semibold text-white"
        >
          Save person
        </button>
      </form>

      <ul className="grid gap-3">
        {people.map((person) => (
          <li
            key={person.id}
            className="rounded-3xl border border-line bg-paper-2 p-4"
          >
            <form action={updatePersonName} className="grid gap-2">
              <input type="hidden" name="personId" value={person.id} />
              <label className="grid gap-2 text-sm font-semibold">
                Name
                <input
                  name="name"
                  defaultValue={person.name}
                  required
                  maxLength={80}
                  className="min-h-12 rounded-2xl border border-line bg-paper px-3 text-base font-normal"
                />
              </label>
              <button
                type="submit"
                className="min-h-11 rounded-2xl border border-line px-4 text-sm font-semibold"
              >
                Update name
              </button>
            </form>
            {person.isDefault ? (
              <p className="mt-3 text-sm font-semibold text-teal">Default person</p>
            ) : (
              <form action={makeDefaultPerson} className="mt-3">
                <input type="hidden" name="personId" value={person.id} />
                <button
                  type="submit"
                  className="min-h-11 rounded-2xl bg-teal/10 px-4 text-sm font-semibold text-teal"
                >
                  Make default
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
