export { auth as proxy } from "@/auth";

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons/|sw.js|robots.txt|manifest.webmanifest).*)",
  ],
};
