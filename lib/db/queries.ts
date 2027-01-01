import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  activities,
  activityAnswers,
  activityParticipants,
  people,
  type Rating,
} from "@/lib/db/schema";
import { addDays } from "@/lib/dates";
import type { ExportPayload } from "@/lib/export-format";
import type { PromptActivity } from "@/lib/prompt";

export type ActivityListItem = {
  id: string;
  title: string;
  date: string;
  note: string | null;
  rating: Rating;
  createdAt: Date;
  participants: { id: string; name: string }[];
};

export type ActivityDetail = ActivityListItem & {
  answers: { questionKey: string; answerText: string }[];
};

export async function ensureSeedPerson() {
  const db = getDb();
  const existing = await db.select({ id: people.id }).from(people).limit(1);
  if (existing.length > 0) return;

  const name = process.env.SEED_PERSON_NAME?.trim();
  if (!name) return;

  await db.insert(people).values({ name, isDefault: true });
}

export async function listPeople() {
  const db = getDb();
  return db
    .select()
    .from(people)
    .orderBy(desc(people.isDefault), people.name);
}

export async function listActivities(): Promise<ActivityListItem[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(activities)
    .orderBy(desc(activities.date), desc(activities.createdAt));

  if (rows.length === 0) return [];

  const ids = rows.map((row) => row.id);
  const participantRows = await db
    .select({
      activityId: activityParticipants.activityId,
      personId: people.id,
      name: people.name,
    })
    .from(activityParticipants)
    .innerJoin(people, eq(activityParticipants.personId, people.id))
    .where(inArray(activityParticipants.activityId, ids));

  const byActivity = new Map<string, { id: string; name: string }[]>();
  for (const row of participantRows) {
    const list = byActivity.get(row.activityId) ?? [];
    list.push({ id: row.personId, name: row.name });
    byActivity.set(row.activityId, list);
  }

  return rows.map((row) => ({
    ...row,
    participants: byActivity.get(row.id) ?? [],
  }));
}

export async function getActivity(id: string): Promise<ActivityDetail | null> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(activities)
    .where(eq(activities.id, id))
    .limit(1);
  if (!row) return null;

  const participantRows = await db
    .select({
      id: people.id,
      name: people.name,
    })
    .from(activityParticipants)
    .innerJoin(people, eq(activityParticipants.personId, people.id))
    .where(eq(activityParticipants.activityId, id));

  const answers = await db
    .select({
      questionKey: activityAnswers.questionKey,
      answerText: activityAnswers.answerText,
    })
    .from(activityAnswers)
    .where(eq(activityAnswers.activityId, id));

  return {
    ...row,
    participants: participantRows,
    answers,
  };
}

export async function getLastActivity(): Promise<ActivityDetail | null> {
  const db = getDb();
  const [row] = await db
    .select({ id: activities.id })
    .from(activities)
    .orderBy(desc(activities.date), desc(activities.createdAt))
    .limit(1);
  if (!row) return null;
  return getActivity(row.id);
}

export async function createActivityRecord(input: {
  title: string;
  date: string;
  note: string | null;
  rating: Rating;
  participantIds: string[];
}) {
  const db = getDb();
  const [created] = await db
    .insert(activities)
    .values({
      title: input.title,
      date: input.date,
      note: input.note,
      rating: input.rating,
    })
    .returning();

  if (input.participantIds.length > 0) {
    await db.insert(activityParticipants).values(
      input.participantIds.map((personId) => ({
        activityId: created.id,
        personId,
      })),
    );
  }

  return created;
}

export async function updateActivityRating(id: string, rating: Rating) {
  const db = getDb();
  await db.update(activities).set({ rating }).where(eq(activities.id, id));
}

export async function upsertAnswer(
  activityId: string,
  questionKey: string,
  answerText: string,
) {
  const db = getDb();
  const trimmed = answerText.trim();

  if (!trimmed) {
    await db
      .delete(activityAnswers)
      .where(
        and(
          eq(activityAnswers.activityId, activityId),
          eq(activityAnswers.questionKey, questionKey),
        ),
      );
    return;
  }

  await db
    .insert(activityAnswers)
    .values({ activityId, questionKey, answerText: trimmed })
    .onConflictDoUpdate({
      target: [activityAnswers.activityId, activityAnswers.questionKey],
      set: { answerText: trimmed },
    });
}

export async function addPerson(name: string) {
  const db = getDb();
  const existing = await db.select({ id: people.id }).from(people).limit(1);
  const [created] = await db
    .insert(people)
    .values({ name, isDefault: existing.length === 0 })
    .returning();
  return created;
}

export async function setDefaultPerson(id: string) {
  const db = getDb();
  await db.update(people).set({ isDefault: false });
  await db.update(people).set({ isDefault: true }).where(eq(people.id, id));
}

export async function renamePerson(id: string, name: string) {
  const db = getDb();
  await db.update(people).set({ name }).where(eq(people.id, id));
}

export async function activitiesSince(fromDate: string) {
  const db = getDb();
  return db
    .select()
    .from(activities)
    .where(gte(activities.date, fromDate))
    .orderBy(desc(activities.date), desc(activities.createdAt));
}

export async function getPromptActivities(today: string): Promise<PromptActivity[]> {
  const fromDate = addDays(today, -13);
  const rows = await activitiesSince(fromDate);
  if (rows.length === 0) return [];

  const ids = rows.map((row) => row.id);
  const db = getDb();

  const participantRows = await db
    .select({
      activityId: activityParticipants.activityId,
      name: people.name,
    })
    .from(activityParticipants)
    .innerJoin(people, eq(activityParticipants.personId, people.id))
    .where(inArray(activityParticipants.activityId, ids));

  const answerRows = await db
    .select()
    .from(activityAnswers)
    .where(inArray(activityAnswers.activityId, ids));

  return rows.map((row) => ({
    date: row.date,
    title: row.title,
    note: row.note,
    rating: row.rating,
    participants: participantRows
      .filter((item) => item.activityId === row.id)
      .map((item) => item.name),
    answers: answerRows
      .filter((item) => item.activityId === row.id)
      .map((item) => ({
        questionKey: item.questionKey,
        answerText: item.answerText,
      })),
  }));
}

export async function getExportPayload(): Promise<ExportPayload> {
  const db = getDb();
  const allPeople = await listPeople();
  const allActivities = await db
    .select()
    .from(activities)
    .orderBy(desc(activities.date), desc(activities.createdAt));

  const ids = allActivities.map((row) => row.id);
  const participantRows =
    ids.length === 0
      ? []
      : await db
          .select()
          .from(activityParticipants)
          .where(inArray(activityParticipants.activityId, ids));
  const answerRows =
    ids.length === 0
      ? []
      : await db
          .select()
          .from(activityAnswers)
          .where(inArray(activityAnswers.activityId, ids));

  return {
    exportedAt: new Date().toISOString(),
    people: allPeople.map((person) => ({
      id: person.id,
      name: person.name,
      isDefault: person.isDefault,
    })),
    activities: allActivities.map((activity) => ({
      id: activity.id,
      title: activity.title,
      date: activity.date,
      note: activity.note,
      rating: activity.rating,
      createdAt: activity.createdAt.toISOString(),
      participantIds: participantRows
        .filter((row) => row.activityId === activity.id)
        .map((row) => row.personId),
      answers: answerRows
        .filter((row) => row.activityId === activity.id)
        .map((row) => ({
          questionKey: row.questionKey,
          answerText: row.answerText,
        })),
    })),
  };
}

export async function activityDates(): Promise<string[]> {
  const db = getDb();
  const rows = await db
    .selectDistinct({ date: activities.date })
    .from(activities);
  return rows.map((row) => row.date);
}

export async function countPeople() {
  const db = getDb();
  const [row] = await db
    .select({ count: sql<number>`count(*)` })
    .from(people);
  return Number(row?.count ?? 0);
}
