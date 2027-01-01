import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getExportPayload } from "@/lib/db/queries";
import { toMarkdown } from "@/lib/export-format";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const format = new URL(request.url).searchParams.get("format") ?? "json";
  const payload = await getExportPayload();

  if (format === "markdown") {
    return new NextResponse(toMarkdown(payload), {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": 'attachment; filename="adventure-together.md"',
      },
    });
  }

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="adventure-together.json"',
    },
  });
}
