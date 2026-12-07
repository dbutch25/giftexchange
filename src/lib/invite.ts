import "server-only";
import { db } from "@/lib/db";

/**
 * Links a signed-in user to an invite, if the seat is still free and they
 * aren't already in that exchange. Returns the exchange id.
 */
export async function claimInvite(participantId: string, user: { id: string; name?: string | null }) {
  const participant = await db.participant.findUniqueOrThrow({ where: { id: participantId } });
  const alreadyIn = await db.participant.findFirst({
    where: { exchangeId: participant.exchangeId, userId: user.id },
  });
  if (!alreadyIn) {
    await db.participant.updateMany({
      where: { id: participant.id, userId: null },
      data: { userId: user.id, joinedAt: new Date() },
    });
    if (!user.name) await db.user.update({ where: { id: user.id }, data: { name: participant.name } });
  }
  return participant.exchangeId;
}
