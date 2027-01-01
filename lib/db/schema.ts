import {
  boolean,
  date,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const ratingEnum = pgEnum("rating", ["meh", "ok", "great"]);

export const people = pgTable("people", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  isDefault: boolean("is_default").notNull().default(false),
});

export const activities = pgTable("activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  date: date("date", { mode: "string" }).notNull(),
  note: text("note"),
  rating: ratingEnum("rating").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const activityParticipants = pgTable(
  "activity_participants",
  {
    activityId: uuid("activity_id")
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    personId: uuid("person_id")
      .notNull()
      .references(() => people.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.activityId, table.personId] }),
  ],
);

export const activityAnswers = pgTable(
  "activity_answers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    activityId: uuid("activity_id")
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    questionKey: text("question_key").notNull(),
    answerText: text("answer_text").notNull(),
  },
  (table) => [
    uniqueIndex("activity_answers_activity_question_idx").on(
      table.activityId,
      table.questionKey,
    ),
  ],
);

export type Person = typeof people.$inferSelect;
export type Activity = typeof activities.$inferSelect;
export type ActivityAnswer = typeof activityAnswers.$inferSelect;
export type Rating = (typeof ratingEnum.enumValues)[number];
