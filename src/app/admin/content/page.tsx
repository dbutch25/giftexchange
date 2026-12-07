import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { SubmitButton } from "@/components/submit-button";
import { Panel } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import { getContent } from "@/lib/content";
import { CONTENT_FIELDS, type ContentField } from "@/lib/content-registry";
import { saveContent } from "../actions";
import { ImageField } from "./image-field";

export const metadata: Metadata = { title: "Page content" };

export default async function ContentPage() {
  const content = await getContent();
  const groups = Map.groupBy(CONTENT_FIELDS as readonly ContentField[], (f) => f.group);

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold">Page content</h1>
        <p className="text-muted-foreground">Change the wording and images people see. Clear a field to go back to the original text.</p>
      </div>
      <ActionForm action={saveContent} className="flex flex-col gap-6">
        {[...groups].map(([group, fields]) => (
          <Panel key={group} aria-label={group}>
            <h2 className="text-lg font-semibold">{group}</h2>
            {fields.map((f) => {
              const value = content[f.key as keyof typeof content];
              return (
                <div key={f.key} className="flex flex-col gap-1.5">
                  {f.type === "image" ? (
                    <ImageField name={f.key} label={f.label} defaultValue={value} />
                  ) : (
                    <Label>
                      <span className="text-sm text-foreground">{f.label}</span>
                      {f.type === "textarea" ? (
                        <Textarea name={f.key} defaultValue={value} rows={4} />
                      ) : (
                        <Input name={f.key} defaultValue={value} />
                      )}
                    </Label>
                  )}
                  {f.help ? <p className="text-xs text-muted-foreground">{f.help}</p> : null}
                </div>
              );
            })}
          </Panel>
        ))}
        <div className="sticky bottom-4 flex justify-end">
          <SubmitButton size="lg" pendingText="Publishing…" className="shadow-lg shadow-black/30">
            Publish changes
          </SubmitButton>
        </div>
      </ActionForm>
    </>
  );
}
