import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins/magic-link";
import { db } from "@/lib/db";
import { adminEmails } from "@/lib/env";
import { sendSignInEmail, SIGN_IN_LINK_DAYS } from "@/lib/email";

/** When set, magic links are handed back to the caller instead of emailed (see createDirectSignInUrl). */
const captureLink = new AsyncLocalStorage<{ url?: string }>();

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  user: {
    additionalFields: {
      role: { type: "string", input: false, defaultValue: "USER" },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Anyone listed in ADMIN_EMAILS becomes a CMS admin when they first sign in.
        before: async (user) => {
          const isAdmin = adminEmails().includes(user.email.toLowerCase());
          return { data: { ...user, role: isAdmin ? "ADMIN" : "USER" } };
        },
      },
    },
  },
  plugins: [
    magicLink({
      // Long-lived so people can click the email whenever they get to it. Still single-use.
      expiresIn: SIGN_IN_LINK_DAYS * 24 * 60 * 60,
      sendMagicLink: async ({ email, url }) => {
        const capture = captureLink.getStore();
        if (capture) {
          capture.url = url;
          return;
        }
        await sendSignInEmail(email, url);
      },
    }),
    nextCookies(), // must be last
  ],
});

export type Session = typeof auth.$Infer.Session;

/**
 * Creates a one-time sign-in URL for `email` without sending an email.
 * Only use it when the caller has already proven they own that inbox —
 * e.g. they opened an invite link that was emailed to that address.
 */
export async function createDirectSignInUrl(opts: { email: string; name?: string; callbackURL: string }) {
  const store: { url?: string } = {};
  const requestHeaders = new Headers(await headers());
  await captureLink.run(store, () =>
    auth.api.signInMagicLink({
      body: {
        email: opts.email,
        name: opts.name,
        callbackURL: opts.callbackURL,
        errorCallbackURL: `/sign-in?callbackURL=${encodeURIComponent(opts.callbackURL)}`,
      },
      headers: requestHeaders,
    }),
  );
  if (!store.url) throw new Error("Could not create a sign-in link.");
  return store.url;
}
