import 'server-only';
import NextAuth from 'next-auth';
import Nodemailer from 'next-auth/providers/nodemailer';
import PostgresAdapter from '@auth/pg-adapter';
import { pool } from '@/lib/db/pool';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PostgresAdapter(pool),
  providers: [
    Nodemailer({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: Number(process.env.EMAIL_SERVER_PORT ?? 1025),
        auth:
          process.env.EMAIL_SERVER_USER && process.env.EMAIL_SERVER_PASSWORD
            ? {
                user: process.env.EMAIL_SERVER_USER,
                pass: process.env.EMAIL_SERVER_PASSWORD,
              }
            : undefined,
      },
      from: process.env.EMAIL_FROM,
    }),
  ],
  pages: {
    signIn: '/login',
    verifyRequest: '/login?check=email',
  },
  callbacks: {
    // Drives the proxy's redirect decision. Return true → continue,
    // false → redirect to signIn page (/login), NextResponse → custom redirect.
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl;
      // /login is the only public app route. Auth.js's own /api/auth/*
      // handlers are intercepted by `auth` itself before this callback runs.
      if (pathname === '/login') return true;
      return !!session?.user;
    },
    // Surface the (numeric) user id on the session object so callers don't
    // have to round-trip through `auth()` + `getUser()` for the id alone.
    async session({ session, user }) {
      if (session.user && user) {
        session.user.id = String(user.id);
      }
      return session;
    },
  },
});
