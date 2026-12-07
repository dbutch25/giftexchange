import { z } from "zod";

const trimmed = (max: number) => z.string().trim().min(1, "Required").max(max);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null)
    .nullish();

export const exchangeSchema = z.object({
  name: trimmed(80),
  budget: optionalText(40),
  exchangeDate: z
    .string()
    .trim()
    .transform((v, ctx) => {
      if (!v) return null;
      const d = new Date(`${v}T00:00:00Z`);
      if (Number.isNaN(d.getTime())) {
        ctx.addIssue({ code: "custom", message: "Enter a valid date" });
        return z.NEVER;
      }
      return d;
    })
    .nullish(),
});

export const createExchangeSchema = exchangeSchema.extend({
  yourName: trimmed(60),
});

export const participantSchema = z.object({
  name: trimmed(60),
  email: z.email("Enter a valid email").trim().toLowerCase().max(200),
});

export const exclusionSchema = z
  .object({
    aId: z.string().min(1, "Pick a person"),
    bId: z.string().min(1, "Pick a person"),
    bothWays: z.coerce.boolean().default(false),
  })
  .refine((v) => v.aId !== v.bId, { message: "Pick two different people", path: ["bId"] });

export const wishSchema = z.object({
  title: trimmed(120),
  details: optionalText(300),
  url: z
    .string()
    .trim()
    .transform((v) => v || null)
    .pipe(z.url({ protocol: /^https?$/, message: "Links must start with http:// or https://" }).nullable())
    .nullish(),
});

export const questionSchema = z.object({ body: trimmed(500) });
export const answerSchema = z.object({ answer: trimmed(500) });

export const faqSchema = z.object({
  question: trimmed(200),
  answer: trimmed(2000),
  position: z.coerce.number().int().min(0).max(999).default(0),
  published: z.coerce.boolean().default(false),
});

/** Turns a FormData into a plain object; checkboxes absent from the form become undefined. */
export function formObject(fd: FormData) {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string") out[k] = v;
  return out;
}

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Something's not right with that.";
}
