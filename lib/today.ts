import { cookies } from "next/headers";
import { todayInTimeZone } from "@/lib/dates";

export async function getToday(): Promise<string> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("tz")?.value;
  const timeZone = raw ? decodeURIComponent(raw) : "UTC";

  try {
    return todayInTimeZone(timeZone);
  } catch {
    return todayInTimeZone("UTC");
  }
}
