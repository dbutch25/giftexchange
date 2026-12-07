import "server-only";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1), // Neon pooled ("-pooler" host) — used by the app
  DATABASE_URL_UNPOOLED: z.string().optional(), // Neon direct — used by Prisma migrations
  BETTER_AUTH_SECRET: z.string().min(32, "Generate one with: openssl rand -base64 32"),
  BETTER_AUTH_URL: z.url(),
  // Optional in development: without a key, emails are printed to the server console.
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("Gift Exchange <onboarding@resend.dev>"),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  ADMIN_EMAILS: z.string().default(""),
});

type Env = z.infer<typeof schema>;
let cached: Env | undefined;

/** Validated server env. Read lazily so `next build` works without secrets. */
export function env(): Env {
  if (!cached) cached = schema.parse(process.env);
  return cached;
}

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}
