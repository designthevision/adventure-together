"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function TimezoneCookie() {
  const router = useRouter();

  useEffect(() => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const current = document.cookie
      .split("; ")
      .find((part) => part.startsWith("tz="))
      ?.slice(3);

    if (timeZone && current !== encodeURIComponent(timeZone)) {
      document.cookie = `tz=${encodeURIComponent(timeZone)}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    }
  }, [router]);

  return null;
}
