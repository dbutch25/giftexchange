import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Same precedence as Next.js: .env.local wins over .env. Existing env vars (e.g. on Vercel) win over both.
config({ path: ".env.local" });
config({ path: ".env" });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Prisma CLI (migrate, studio) needs Neon's DIRECT connection: the pooler breaks
    // migrations with errors like `prepared statement "s0" already exists`.
    // Falls back to DATABASE_URL so `prisma generate` works where only that is set.
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "",
  },
});
