"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { signUpload } from "@/lib/cloudinary";
import { CONTENT_DEFAULTS, CONTENT_FIELDS } from "@/lib/content-registry";
import { requireAdmin } from "@/lib/session";
import { type ActionResult, faqSchema, firstError, formObject } from "@/lib/validation";

export async function getUploadSignature() {
  await requireAdmin();
  return signUpload("gift-exchange/cms");
}

export async function saveContent(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const admin = await requireAdmin();
  const ops = [];
  for (const field of CONTENT_FIELDS) {
    const raw = fd.get(field.key);
    if (typeof raw !== "string") continue; // field not on this form
    const value = raw.replace(/\r\n/g, "\n").trim().slice(0, 5000);
    if (field.type === "image" && value && !value.startsWith("https://res.cloudinary.com/")) {
      return { ok: false, error: `${field.label} must be uploaded through the image picker.` };
    }
    // Empty or default → remove the override so the default shows (and future default changes apply).
    if (!value && field.type !== "image") {
      ops.push(db.siteContent.deleteMany({ where: { key: field.key } }));
    } else if (value === CONTENT_DEFAULTS[field.key]) {
      ops.push(db.siteContent.deleteMany({ where: { key: field.key } }));
    } else {
      ops.push(
        db.siteContent.upsert({
          where: { key: field.key },
          create: { key: field.key, value, updatedById: admin.id },
          update: { value, updatedById: admin.id },
        }),
      );
    }
  }
  await db.$transaction(ops);
  revalidatePath("/", "layout");
  return { ok: true, message: "Published" };
}

export async function createFaq(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = faqSchema.safeParse(formObject(fd));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  await db.faq.create({ data: parsed.data });
  revalidatePath("/", "layout");
  return { ok: true, message: "Question added" };
}

export async function updateFaq(id: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = faqSchema.safeParse(formObject(fd));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  await db.faq.update({ where: { id }, data: parsed.data });
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved" };
}

export async function deleteFaq(id: string): Promise<ActionResult> {
  await requireAdmin();
  await db.faq.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: true, message: "Deleted" };
}

export async function setUserRole(userId: string, role: "USER" | "ADMIN"): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (userId === admin.id && role === "USER") return { ok: false, error: "You can't remove your own admin access." };
  await db.user.update({ where: { id: userId }, data: { role } });
  revalidatePath("/admin/users");
  return { ok: true, message: role === "ADMIN" ? "Made admin" : "Admin access removed" };
}

export async function adminDeleteExchange(id: string): Promise<ActionResult> {
  await requireAdmin();
  await db.exchange.delete({ where: { id } });
  revalidatePath("/admin/exchanges");
  return { ok: true, message: "Exchange deleted" };
}
