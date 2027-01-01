"use client";

import { useEffect, useRef } from "react";

function localToday() {
  return new Date().toLocaleDateString("en-CA");
}

export function LocalDateInput({
  name = "date",
  defaultValue,
}: {
  name?: string;
  defaultValue: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.value = localToday();
    }
  }, []);

  return (
    <input
      ref={ref}
      type="date"
      name={name}
      required
      defaultValue={defaultValue}
      className="min-h-12 w-full rounded-2xl border border-line bg-paper-2 px-3 text-base"
    />
  );
}

export function TodayField({
  name = "today",
  fallback,
}: {
  name?: string;
  fallback: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.value = localToday();
    }
  }, []);

  return <input ref={ref} type="hidden" name={name} defaultValue={fallback} />;
}
