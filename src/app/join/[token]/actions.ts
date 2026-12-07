"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { claimInvite } from "@/lib/invite";
import { requireUser } from "@/lib/session";

/** Used when someone signed in with a different email chooses to join with this invite. */
export async function joinExchange(token: string) {
  const user = await requireUser(`/join/${token}`);
  const participant = await db.participant.findUnique({ where: { inviteToken: token } });
  if (!participant) redirect("/exchanges");
  const exchangeId = await claimInvite(participant.id, user);
  redirect(`/exchanges/${exchangeId}/me`);
}
