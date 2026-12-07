import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * App queries use Neon's POOLED connection (DATABASE_URL, host contains "-pooler").
 * Migrations use the direct one instead — see prisma.config.ts.
 *
 * One pg Pool per server instance, handed to Vercel so idle connections are
 * closed cleanly before a Fluid compute instance is suspended.
 */
const globalForDb = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
  attachDatabasePool(pool);
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

export const db = globalForDb.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForDb.prisma = db;
