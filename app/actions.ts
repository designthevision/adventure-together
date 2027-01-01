"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-guard";
import { isIsoDate } from "@/lib/dates";
import {
  addPerson,
  createActivityRecord,
  getLastActivity,
  listPeople,
  renamePerson,
  setDefaultPerson,
  updateActivityRating,
  upsertAnswer,
} from "@/lib/db/queries";
import { isRating } from "@/lib/ratings";
import { QUESTIONS } from "@/lib/questions";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function logActivity(formData: FormData) {
  await requireUser();

  const title = readString(formData, "title");
  const date = readString(formData, "date");
  const note = readString(formData, "note");
  const rating = readString(formData, "rating");
  const participantIds = formData
    .getAll("participants")
    .filter((value): value is string => typeof value === "string");

  if (!title) throw new Error("Title is required");
  if (!isIsoDate(date)) throw new Error("Date is invalid");
  if (!isRating(rating)) throw new Error("Rating is required");
  if (participantIds.length === 0) throw new Error("Pick who was there");

  const created = await createActivityRecord({
    title,
    date,
    note: note || null,
    rating,
    participantIds,
  });

  revalidatePath("/");
  redirect(`/activities/${created.id}`);
}

export async function againTonight(formData: FormData) {
  await requireUser();
  const today = readString(formData, "today");
  if (!isIsoDate(today)) throw new Error("Date is invalid");

  const last = await getLastActivity();
  if (!last) throw new Error("Log an activity first");

  const created = await createActivityRecord({
    title: last.title,
    date: today,
    note: null,
    rating: last.rating,
    participantIds: last.participants.map((person) => person.id),
  });

  revalidatePath("/");
  redirect(`/activities/${created.id}`);
}

export async function saveRating(formData: FormData) {
  await requireUser();
  const id = readString(formData, "activityId");
  const rating = readString(formData, "rating");
  if (!id || !isRating(rating)) throw new Error("Rating is invalid");
  await updateActivityRating(id, rating);
  revalidatePath("/");
  revalidatePath(`/activities/${id}`);
}

export async function saveAnswer(formData: FormData) {
  await requireUser();
  const activityId = readString(formData, "activityId");
  const questionKey = readString(formData, "questionKey");
  const answerText = readString(formData, "answerText");
  if (!activityId) throw new Error("Activity is required");
  if (!QUESTIONS.some((question) => question.key === questionKey)) {
    throw new Error("Unknown question");
  }
  await upsertAnswer(activityId, questionKey, answerText);
  revalidatePath(`/activities/${activityId}`);
}

export async function createPerson(formData: FormData) {
  await requireUser();
  const name = readString(formData, "name");
  if (!name) throw new Error("Name is required");
  await addPerson(name);
  revalidatePath("/");
  revalidatePath("/people");
  revalidatePath("/log");
}

export async function makeDefaultPerson(formData: FormData) {
  await requireUser();
  const id = readString(formData, "personId");
  if (!id) throw new Error("Person is required");
  const roster = await listPeople();
  if (!roster.some((person) => person.id === id)) {
    throw new Error("Person not found");
  }
  await setDefaultPerson(id);
  revalidatePath("/");
  revalidatePath("/people");
  revalidatePath("/log");
}

export async function updatePersonName(formData: FormData) {
  await requireUser();
  const id = readString(formData, "personId");
  const name = readString(formData, "name");
  if (!id || !name) throw new Error("Name is required");
  await renamePerson(id, name);
  revalidatePath("/");
  revalidatePath("/people");
  revalidatePath("/log");
}
