import type { Metadata } from "next";
import { Plus, Trash2 } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { ActionForm } from "@/components/action-form";
import { SubmitButton } from "@/components/submit-button";
import { Badge, Panel } from "@/components/ui/card";
import { Checkbox, Input, Label, Textarea } from "@/components/ui/form-controls";
import { db } from "@/lib/db";
import { createFaq, deleteFaq, updateFaq } from "../actions";

export const metadata: Metadata = { title: "FAQs" };

export default async function FaqsPage() {
  const faqs = await db.faq.findMany({ orderBy: [{ position: "asc" }, { createdAt: "asc" }] });

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold">FAQs</h1>
        <p className="text-muted-foreground">Published questions appear on the home page, lowest order number first.</p>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[3_1_420px] flex-col gap-3">
          {faqs.length === 0 ? <p className="text-muted-foreground">No questions yet.</p> : null}
          {faqs.map((f) => (
            <details key={f.id} className="rounded-2xl border border-border bg-card">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4">
                <span className="flex-1 font-medium">{f.question}</span>
                {!f.published ? <Badge variant="pending">Hidden</Badge> : null}
                <span className="text-xs text-muted-foreground">#{f.position}</span>
              </summary>
              <div className="flex flex-col gap-3 border-t border-border p-5">
                <ActionForm action={updateFaq.bind(null, f.id)} className="flex flex-col gap-3">
                  <FaqFields question={f.question} answer={f.answer} position={f.position} published={f.published} />
                  <SubmitButton variant="outline" className="self-start">Save</SubmitButton>
                </ActionForm>
                <ActionButton
                  variant="ghost"
                  className="self-start text-destructive hover:text-destructive"
                  action={deleteFaq.bind(null, f.id)}
                  confirm="Delete this question?"
                >
                  <Trash2 aria-hidden="true" /> Delete
                </ActionButton>
              </div>
            </details>
          ))}
        </div>
        <Panel className="flex-[2_1_300px]" aria-labelledby="new-faq">
          <h2 id="new-faq" className="text-lg font-semibold">Add a question</h2>
          <ActionForm action={createFaq} resetOnSuccess className="flex flex-col gap-3">
            <FaqFields position={faqs.length} published />
            <SubmitButton className="self-start"><Plus aria-hidden="true" /> Add</SubmitButton>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}

function FaqFields(props: { question?: string; answer?: string; position?: number; published?: boolean }) {
  return (
    <>
      <Label>
        Question
        <Input name="question" required defaultValue={props.question} />
      </Label>
      <Label>
        Answer
        <Textarea name="answer" required defaultValue={props.answer} rows={4} />
      </Label>
      <div className="flex flex-wrap items-end gap-4">
        <Label className="w-28">
          Order
          <Input name="position" type="number" min={0} defaultValue={props.position ?? 0} />
        </Label>
        <label className="flex min-h-11 items-center gap-2.5 text-sm">
          <Checkbox name="published" value="true" defaultChecked={props.published} /> Published
        </label>
      </div>
    </>
  );
}
