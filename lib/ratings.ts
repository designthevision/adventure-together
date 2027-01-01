import type { Rating } from "@/lib/db/schema";

export const RATINGS: {
  value: Rating;
  face: string;
  label: string;
}[] = [
  { value: "meh", face: "😐", label: "Okay" },
  { value: "ok", face: "🙂", label: "Good" },
  { value: "great", face: "🤩", label: "Amazing" },
];

export function isRating(value: string): value is Rating {
  return value === "meh" || value === "ok" || value === "great";
}

export function ratingFace(rating: Rating): string {
  return RATINGS.find((item) => item.value === rating)?.face ?? "🙂";
}

export function ratingLabel(rating: Rating): string {
  return RATINGS.find((item) => item.value === rating)?.label ?? "Good";
}
