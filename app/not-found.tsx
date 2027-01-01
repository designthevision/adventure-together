import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-1 flex-col justify-center px-5">
      <h1 className="font-display text-3xl">Page not found</h1>
      <Link href="/" className="mt-4 font-semibold text-teal">
        Back home
      </Link>
    </div>
  );
}
