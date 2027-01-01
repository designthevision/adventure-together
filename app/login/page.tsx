import { auth, signIn } from "@/auth";
import { redirect } from "next/navigation";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user) redirect("/");

  const params = await searchParams;
  const denied = params.error === "AccessDenied";

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
        Private
      </p>
      <h1 className="mt-2 font-display text-4xl text-ink">Adventure Together</h1>
      <p className="mt-3 text-base leading-7 text-muted">
        Sign in with the allowed GitHub account to log shared activities.
      </p>
      {denied ? (
        <p className="mt-4 rounded-2xl bg-clay/15 px-4 py-3 text-sm text-ink">
          That GitHub account is not allowed to open this app.
        </p>
      ) : null}
      <form
        className="mt-8"
        action={async () => {
          "use server";
          await signIn("github", { redirectTo: "/" });
        }}
      >
        <button
          type="submit"
          className="min-h-12 w-full rounded-2xl bg-teal px-4 text-base font-semibold text-white"
        >
          Continue with GitHub
        </button>
      </form>
    </div>
  );
}
