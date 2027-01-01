import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isIsoDate, todayInTimeZone } from "@/lib/dates";
import { getPromptActivities } from "@/lib/db/queries";
import { buildActivityPrompt } from "@/lib/prompt";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const todayParam = url.searchParams.get("today") ?? "";
  const today = isIsoDate(todayParam) ? todayParam : todayInTimeZone();
  const activities = await getPromptActivities(today);
  return NextResponse.json({ prompt: buildActivityPrompt(activities) });
}
