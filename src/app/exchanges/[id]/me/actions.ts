"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireParticipant } from "@/lib/session";
import { type ActionResult, answerSchema, firstError, formObject, questionSchema, wishSchema } from "@/lib/validation";

const path = (id: string) => `/exchanges/${id}/me`;

export async function markRevealed(exchangeId: string): Promise<void> {
  const { participant } = await requireParticipant(exchangeId);
  await db.assignment.updateMany({
    where: { giverId: participant.id, revealedAt: null },
    data: { revealedAt: new Date() },
  });
}

export async function addWish(exchangeId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const { participant } = await requireParticipant(exchangeId);
  const parsed = wishSchema.safeParse(formObject(fd));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const count = await db.wishItem.count({ where: { participantId: participant.id } });
  if (count >= 30) return { ok: false, error: "That's a generous list! 30 ideas is the limit." };
  await db.wishItem.create({ data: { ...parsed.data, participantId: participant.id, position: count } });
  revalidatePath(path(exchangeId));
  return { ok: true, message: "Added to your wishlist" };
}

export async function updateWish(exchangeId: string, wishId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const { participant } = await requireParticipant(exchangeId);
  const parsed = wishSchema.safeParse(formObject(fd));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { count } = await db.wishItem.updateMany({ where: { id: wishId, participantId: participant.id }, data: parsed.data });
  if (!count) return { ok: false, error: "Wish not found." };
  revalidatePath(path(exchangeId));
  return { ok: true, message: "Saved" };
}

export async function deleteWish(exchangeId: string, wishId: string): Promise<ActionResult> {
  const { participant } = await requireParticipant(exchangeId);
  await db.wishItem.deleteMany({ where: { id: wishId, participantId: participant.id } });
  revalidatePath(path(exchangeId));
  return { ok: true };
}

/** The giver asks the person they drew a question. The receiver never learns who asked. */
export async function askQuestion(exchangeId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const { participant } = await requireParticipant(exchangeId);
  const parsed = questionSchema.safeParse(formObject(fd));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const assignment = await db.assignment.findUnique({ where: { giverId: participant.id } });
  if (!assignment) return { ok: false, error: "Names haven't been drawn yet." };
  const open = await db.question.count({ where: { assignmentId: assignment.id, answer: null } });
  if (open >= 5) return { ok: false, error: "Wait for an answer before asking more." };
  await db.question.create({ data: { assignmentId: assignment.id, body: parsed.data.body } });
  revalidatePath(path(exchangeId));
  return { ok: true, message: "Question sent anonymously" };
}

export async function answerQuestion(exchangeId: string, questionId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const { participant } = await requireParticipant(exchangeId);
  const parsed = answerSchema.safeParse(formObject(fd));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  // Only the receiver of that assignment may answer.
  const { count } = await db.question.updateMany({
    where: { id: questionId, assignment: { receiverId: participant.id } },
    data: { answer: parsed.data.answer, answeredAt: new Date() },
  });
  if (!count) return { ok: false, error: "Question not found." };
  revalidatePath(path(exchangeId));
  return { ok: true, message: "Answer sent" };
}
