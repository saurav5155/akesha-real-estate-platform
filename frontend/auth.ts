import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { callGoogleBackend } from "@/lib/google-backend";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 8 * 60 * 60, updateAge: 15 * 60 },
  pages: { signIn: "/admin/login", error: "/admin/login" },
  providers: [Google],
  callbacks: {
    async signIn({ user, profile }) {
      const email = user.email?.trim().toLowerCase();
      if (!email || (profile as { email_verified?: boolean } | undefined)?.email_verified !== true) return false;
      try {
        await callGoogleBackend({ method: "POST", path: "/auth/authorize", query: {}, body: { touch: true } }, email);
        return true;
      } catch {
        return false;
      }
    },
    async session({ session, token }) {
      if (session.user && token.email) session.user.email = String(token.email);
      return session;
    },
  },
});
