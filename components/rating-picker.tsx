"use client";

import { RATINGS } from "@/lib/ratings";
import type { Rating } from "@/lib/db/schema";

export function RatingPicker({
  name = "rating",
  defaultValue = "ok",
  onSelect,
}: {
  name?: string;
  defaultValue?: Rating;
  onSelect?: (rating: Rating) => void;
}) {
  return (
    <fieldset className="grid grid-cols-3 gap-2">
      <legend className="mb-2 text-sm font-semibold text-ink">How was it?</legend>
      {RATINGS.map((rating) => (
        <label
          key={rating.value}
          className="flex cursor-pointer flex-col items-center gap-1 rounded-3xl border border-line bg-paper-2 px-2 py-3 has-[:checked]:border-teal has-[:checked]:bg-teal/10"
        >
          <input
            className="sr-only"
            type="radio"
            name={name}
            value={rating.value}
            defaultChecked={rating.value === defaultValue}
            onChange={() => onSelect?.(rating.value)}
            required
          />
          <span className="text-4xl leading-none" aria-hidden>
            {rating.face}
          </span>
          <span className="text-sm font-semibold">{rating.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
