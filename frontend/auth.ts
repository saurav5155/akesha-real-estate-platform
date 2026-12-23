import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { loginErrorPath } from "@/lib/auth-errors";
import { callGoogleBackend, describeBackendError } from "@/lib/google-backend";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 8 * 60 * 60, updateAge: 15 * 60 },
  pages: { signIn: "/admin/login", error: "/admin/login" },
  providers: [Google],
  callbacks: {
    async signIn({ user, profile }) {
      const email = user.email?.trim().toLowerCase();
      if (!email || (profile as { email_verified?: boolean } | undefined)?.email_verified !== true) return loginErrorPath("INVALID_GOOGLE_LOGIN");
      try {
        await callGoogleBackend({ method: "POST", path: "/auth/authorize", query: {}, body: { touch: true } }, email);
        return true;
      } catch (error) {
        return loginErrorPath(describeBackendError(error).code);
      }
    },
    async session({ session, token }) {
      if (session.user && token.email) session.user.email = String(token.email);
      return session;
    },
  },
});
