import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/auth-guard";

export default async function ExportPage() {
  await requireUser();

  return (
    <AppShell current="/export">
      <h2 className="font-display text-3xl">Export</h2>
      <p className="text-sm leading-6 text-muted">
        Download everything stored in this app. Keep the files private.
      </p>
      <a
        href="/api/export?format=json"
        className="flex min-h-12 items-center justify-center rounded-2xl bg-teal px-4 font-semibold text-white"
      >
        Download JSON
      </a>
      <a
        href="/api/export?format=markdown"
        className="flex min-h-12 items-center justify-center rounded-2xl border border-line bg-paper-2 px-4 font-semibold"
      >
        Download Markdown
      </a>
    </AppShell>
  );
}
