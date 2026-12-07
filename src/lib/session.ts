import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

export async function requireUser(callbackURL = "/exchanges") {
  const session = await getSession();
  if (!session) redirect(`/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`);
  return session.user;
}

export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (user.role !== "ADMIN") notFound();
  return user;
}

/** The exchange, if the user organizes it. Otherwise 404 (never reveal that it exists). */
export async function requireOrganizer(exchangeId: string) {
  const user = await requireUser(`/exchanges/${exchangeId}`);
  const exchange = await db.exchange.findFirst({ where: { id: exchangeId, organizerId: user.id } });
  if (!exchange) notFound();
  return { user, exchange };
}

/** The signed-in user's own participant record in an exchange. */
export async function requireParticipant(exchangeId: string) {
  const user = await requireUser(`/exchanges/${exchangeId}/me`);
  const participant = await db.participant.findFirst({
    where: { exchangeId, userId: user.id },
    include: { exchange: true },
  });
  if (!participant) notFound();
  return { user, participant };
}
