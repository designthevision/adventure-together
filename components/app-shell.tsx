import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/auth";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/log", label: "Log" },
  { href: "/people", label: "People" },
  { href: "/export", label: "Export" },
];

export function AppShell({
  children,
  current,
}: {
  children: ReactNode;
  current: string;
}) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col px-4 pb-36 pt-5">
      <header className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
            Private log
          </p>
          <h1 className="font-display text-3xl leading-none text-ink">
            Adventure Together
          </h1>
        </div>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
        >
          <button
            type="submit"
            className="whitespace-nowrap rounded-full border border-line bg-paper-2 px-3 py-1.5 text-sm text-muted"
          >
            Sign out
          </button>
        </form>
      </header>
      <main className="flex flex-1 flex-col gap-4">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-paper-2/95 backdrop-blur">
        <ul className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 py-2">
          {NAV.map((item) => {
            const active = current === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex min-h-12 items-center justify-center rounded-2xl text-sm font-semibold ${
                    active ? "bg-teal text-white" : "text-muted"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
