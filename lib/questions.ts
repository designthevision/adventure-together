import { daysBetween } from "@/lib/dates";

export type Question = {
  key: string;
  text: string;
};

export const QUESTIONS: Question[] = [
  { key: "favorite", text: "Who was your favorite today and why?" },
  { key: "bravest", text: "What was the bravest thing someone did?" },
  { key: "friend", text: "Was anyone a good friend today?" },
  {
    key: "laugh_scary",
    text: "What part made you laugh, and was any part scary or sad?",
  },
  {
    key: "transform",
    text: "If you were an Autobot, what would you transform into?",
  },
  { key: "if_there", text: "What would you have done if you were there?" },
  {
    key: "mistake",
    text: "Did anyone make a mistake, and how could they fix it?",
  },
  { key: "next_time", text: "What do you think happens next time?" },
];

const QUESTIONS_PER_NIGHT = 3;
const EPOCH = "1970-01-01";

export function questionByKey(key: string): Question | undefined {
  return QUESTIONS.find((question) => question.key === key);
}

export function questionsForDate(isoDate: string): Question[] {
  const dayNumber = daysBetween(EPOCH, isoDate);
  const start =
    ((dayNumber * QUESTIONS_PER_NIGHT) % QUESTIONS.length + QUESTIONS.length) %
    QUESTIONS.length;

  return Array.from({ length: QUESTIONS_PER_NIGHT }, (_, index) => {
    return QUESTIONS[(start + index) % QUESTIONS.length];
  });
}
