import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      const isAdmin = user.email === process.env.ADMIN_EMAIL;
      await prisma.user.upsert({
        where: { email: user.email },
        update: {
          name: user.name,
          image: user.image,
          ...(isAdmin ? { role: "ADMIN" } : {}),
        },
        create: {
          email: user.email,
          name: user.name,
          image: user.image,
          role: isAdmin ? "ADMIN" : "USER",
        },
      });
      return true;
    },
    async session({ session }) {
      if (session.user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: session.user.email },
        });
        if (dbUser) {
          session.user.id = dbUser.id;
          (session.user as { role?: string }).role = dbUser.role;
        }
      }
      return session;
    },
  },
});