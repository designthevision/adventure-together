import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

function allowedLogin(): string {
  return process.env.ALLOWED_GITHUB_LOGIN?.trim().toLowerCase() ?? "";
}

function githubLogin(profile: unknown): string {
  if (
    profile &&
    typeof profile === "object" &&
    "login" in profile &&
    typeof profile.login === "string"
  ) {
    return profile.login.trim().toLowerCase();
  }
  return "";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [GitHub],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    signIn({ account, profile }) {
      if (account?.provider !== "github") return false;
      const allowed = allowedLogin();
      const login = githubLogin(profile);
      return Boolean(allowed && login && login === allowed);
    },
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl;
      if (
        pathname.startsWith("/login") ||
        pathname.startsWith("/api/auth") ||
        pathname === "/manifest.webmanifest" ||
        pathname === "/robots.txt" ||
        pathname.startsWith("/icons/") ||
        pathname === "/sw.js"
      ) {
        return true;
      }
      return Boolean(session?.user);
    },
  },
});
