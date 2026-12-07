"use server";

import * as Sentry from "@sentry/nextjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { drawNames, DrawImpossibleError } from "@/lib/draw";
import { sendDrawnEmail, sendInviteEmail } from "@/lib/email";
import { requireOrganizer, requireUser } from "@/lib/session";
import {
  type ActionResult,
  createExchangeSchema,
  exchangeSchema,
  exclusionSchema,
  firstError,
  formObject,
  participantSchema,
} from "@/lib/validation";

const path = (id: string) => `/exchanges/${id}`;

/** Email failures shouldn't break the action; they're reported to Sentry instead. */
async function trySend(send: () => Promise<void>) {
  try {
    await send();
    return true;
  } catch (err) {
    Sentry.captureException(err);
    console.error(err);
    return false;
  }
}

export async function createExchange(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = createExchangeSchema.safeParse(formObject(fd));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { yourName, ...data } = parsed.data;

  const exchange = await db.exchange.create({
    data: {
      ...data,
      organizerId: user.id,
      // The organizer takes part too.
      participants: {
        create: { name: yourName, email: user.email.toLowerCase(), userId: user.id, joinedAt: new Date() },
      },
    },
  });
  redirect(path(exchange.id));
}

export async function updateExchange(exchangeId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireOrganizer(exchangeId);
  const parsed = exchangeSchema.safeParse(formObject(fd));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  await db.exchange.update({ where: { id: exchangeId }, data: parsed.data });
  revalidatePath(path(exchangeId));
  return { ok: true, message: "Saved" };
}

export async function addParticipant(exchangeId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const { user, exchange } = await requireOrganizer(exchangeId);
  if (exchange.status !== "DRAFT") return { ok: false, error: "Names are already drawn. Reset the draw to add people." };
  const parsed = participantSchema.safeParse(formObject(fd));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };

  const exists = await db.participant.findUnique({
    where: { exchangeId_email: { exchangeId, email: parsed.data.email } },
  });
  if (exists) return { ok: false, error: `${parsed.data.email} is already in this exchange.` };

  const participant = await db.participant.create({ data: { ...parsed.data, exchangeId } });
  const sent = await trySend(() =>
    sendInviteEmail({
      to: participant.email,
      name: participant.name,
      exchange: exchange.name,
      organizer: user.name || "Your organizer",
      token: participant.inviteToken,
    }),
  );
  revalidatePath(path(exchangeId));
  return sent
    ? { ok: true, message: `Invite sent to ${participant.name}` }
    : { ok: true, message: `${participant.name} added, but the invite email failed. Try resending.` };
}

export async function resendInvite(exchangeId: string, participantId: string): Promise<ActionResult> {
  const { user, exchange } = await requireOrganizer(exchangeId);
  const p = await db.participant.findFirst({ where: { id: participantId, exchangeId } });
  if (!p) return { ok: false, error: "Person not found." };
  const sent = await trySend(() =>
    exchange.status === "DRAWN"
      ? sendDrawnEmail({ to: p.email, name: p.name, exchange: exchange.name, exchangeId, token: p.inviteToken })
      : sendInviteEmail({ to: p.email, name: p.name, exchange: exchange.name, organizer: user.name, token: p.inviteToken }),
  );
  return sent ? { ok: true, message: `Sent to ${p.email}` } : { ok: false, error: "The email couldn't be sent." };
}

export async function removeParticipant(exchangeId: string, participantId: string): Promise<ActionResult> {
  const { exchange, user } = await requireOrganizer(exchangeId);
  if (exchange.status !== "DRAFT") return { ok: false, error: "Reset the draw before removing people." };
  const p = await db.participant.findFirst({ where: { id: participantId, exchangeId } });
  if (!p) return { ok: false, error: "Person not found." };
  if (p.userId === user.id) return { ok: false, error: "You can't remove yourself as the organizer." };
  await db.participant.delete({ where: { id: p.id } });
  revalidatePath(path(exchangeId));
  return { ok: true, message: `${p.name} removed` };
}

export async function addExclusion(exchangeId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const { exchange } = await requireOrganizer(exchangeId);
  if (exchange.status !== "DRAFT") return { ok: false, error: "Reset the draw to change rules." };
  const parsed = exclusionSchema.safeParse(formObject(fd));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { aId, bId, bothWays } = parsed.data;

  const count = await db.participant.count({ where: { exchangeId, id: { in: [aId, bId] } } });
  if (count !== 2) return { ok: false, error: "Pick two people from this exchange." };

  await db.exclusion.upsert({
    where: { exchangeId_aId_bId: { exchangeId, aId, bId } },
    create: { exchangeId, aId, bId, bothWays },
    update: { bothWays },
  });
  revalidatePath(path(exchangeId));
  return { ok: true, message: "Rule added" };
}

export async function removeExclusion(exchangeId: string, exclusionId: string): Promise<ActionResult> {
  const { exchange } = await requireOrganizer(exchangeId);
  if (exchange.status !== "DRAFT") return { ok: false, error: "Reset the draw to change rules." };
  await db.exclusion.deleteMany({ where: { id: exclusionId, exchangeId } });
  revalidatePath(path(exchangeId));
  return { ok: true };
}

export async function runDraw(exchangeId: string): Promise<ActionResult> {
  const { exchange } = await requireOrganizer(exchangeId);
  if (exchange.status !== "DRAFT") return { ok: false, error: "Names are already drawn." };

  const [participants, exclusions] = await Promise.all([
    db.participant.findMany({ where: { exchangeId } }),
    db.exclusion.findMany({ where: { exchangeId } }),
  ]);

  let pairs;
  try {
    pairs = drawNames(
      participants.map((p) => p.id),
      exclusions.map((e) => ({ a: e.aId, b: e.bId, bothWays: e.bothWays })),
    );
  } catch (err) {
    if (err instanceof DrawImpossibleError) return { ok: false, error: err.message };
    throw err;
  }

  // Guard against a double-click drawing twice: only flip DRAFT → DRAWN once.
  const drawn = await db.$transaction(async (tx) => {
    const flipped = await tx.exchange.updateMany({
      where: { id: exchangeId, status: "DRAFT" },
      data: { status: "DRAWN", drawnAt: new Date() },
    });
    if (flipped.count === 0) return false;
    await tx.assignment.createMany({ data: pairs.map((p) => ({ ...p, exchangeId })) });
    return true;
  });
  if (!drawn) return { ok: false, error: "Names are already drawn." };

  const results = await Promise.all(
    participants.map((p) =>
      trySend(() => sendDrawnEmail({ to: p.email, name: p.name, exchange: exchange.name, exchangeId, token: p.inviteToken })),
    ),
  );
  const failed = results.filter((ok) => !ok).length;

  revalidatePath(path(exchangeId));
  return {
    ok: true,
    message: failed ? `Names drawn! ${failed} email(s) failed — use Resend next to each person.` : "Names drawn! Everyone's been emailed.",
  };
}

export async function resetDraw(exchangeId: string): Promise<ActionResult> {
  await requireOrganizer(exchangeId);
  const revealed = await db.assignment.count({ where: { exchangeId, revealedAt: { not: null } } });
  if (revealed > 0) {
    return { ok: false, error: `${revealed} ${revealed === 1 ? "person has" : "people have"} already seen their match, so the draw can't be reset.` };
  }
  await db.$transaction([
    db.assignment.deleteMany({ where: { exchangeId } }),
    db.exchange.update({ where: { id: exchangeId }, data: { status: "DRAFT", drawnAt: null } }),
  ]);
  revalidatePath(path(exchangeId));
  return { ok: true, message: "Draw reset" };
}

export async function deleteExchange(exchangeId: string): Promise<ActionResult> {
  await requireOrganizer(exchangeId);
  await db.exchange.delete({ where: { id: exchangeId } });
  redirect("/exchanges");
}
