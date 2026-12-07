import type { Metadata } from "next";
import { ExternalLink, MessageCircleQuestion, Pencil, Plus, Trash2, TreePine } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { ActionForm } from "@/components/action-form";
import { ExchangeTabs } from "@/components/exchange-tabs";
import { SubmitButton } from "@/components/submit-button";
import { Avatar, Badge, Panel } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import { getContent } from "@/lib/content";
import { db } from "@/lib/db";
import { requireParticipant } from "@/lib/session";
import { daysUntil, formatDate, tint } from "@/lib/utils";
import { addWish, answerQuestion, askQuestion, deleteWish, updateWish } from "./actions";
import { RevealCard } from "./reveal-card";

export const metadata: Metadata = { title: "My match & wishlist" };

export default async function ParticipantPage({ params }: PageProps<"/exchanges/[id]/me">) {
  const { id } = await params;
  const { participant } = await requireParticipant(id);
  const { exchange } = participant;

  const [c, myWishes, giving, receiving] = await Promise.all([
    getContent(),
    db.wishItem.findMany({ where: { participantId: participant.id }, orderBy: { position: "asc" } }),
    // Who I'm buying for, with their wishlist and my questions to them.
    db.assignment.findUnique({
      where: { giverId: participant.id },
      include: {
        receiver: { include: { wishItems: { orderBy: { position: "asc" } } } },
        questions: { orderBy: { createdAt: "asc" } },
      },
    }),
    // Questions my (anonymous) Secret Santa asked me. Never include the giver.
    db.assignment.findUnique({
      where: { receiverId: participant.id },
      select: { questions: { orderBy: { createdAt: "asc" } } },
    }),
  ]);

  const isOrganizer = exchange.organizerId === participant.userId;
  const days = daysUntil(exchange.exchangeDate);
  const questionsForMe = receiving?.questions ?? [];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="font-medium text-muted-foreground">{exchange.name}</span>
          <h1 className="text-3xl font-bold sm:text-4xl md:text-[44px]">Hi {participant.name}</h1>
        </div>
        {days !== null && days >= 0 ? (
          <Badge className="px-3 py-1.5 text-sm">
            <TreePine className="mr-1.5 size-4 text-success" aria-hidden="true" />
            {days === 0
              ? "Exchange day is today!"
              : `${days} ${days === 1 ? "sleep" : "sleeps"} to go · ${formatDate(exchange.exchangeDate)}`}
          </Badge>
        ) : null}
      </div>

      {isOrganizer ? <ExchangeTabs id={id} current="me" /> : null}

      <div className="flex flex-wrap items-stretch gap-5 md:gap-6">
        <Panel className="flex-[1_1_380px] md:min-h-140" aria-label="Your match">
          {giving ? (
            <RevealCard exchangeId={id} hint={c["exchange.revealHint"]}>
              <div className="flex items-center gap-4">
                <Avatar name={giving.receiver.name} color={tint(giving.receiver.id)} size={72} />
                <div className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">You&apos;re buying for</span>
                  <p className="font-display text-5xl leading-none font-semibold text-gold">{giving.receiver.name}</p>
                  {exchange.budget ? <span className="text-sm text-secondary-foreground">Up to {exchange.budget}</span> : null}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="font-semibold">{giving.receiver.name}&apos;s wishlist</h3>
                {giving.receiver.wishItems.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No ideas yet — ask a question below.</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {giving.receiver.wishItems.map((w) => (
                      <li key={w.id} className="flex flex-col gap-0.5 rounded-xl bg-card px-4 py-3">
                        <span className="font-medium">{w.title}</span>
                        {w.details ? <span className="text-[13px] text-muted-foreground">{w.details}</span> : null}
                        {w.url ? (
                          <a href={w.url} target="_blank" rel="noopener noreferrer nofollow" className="-my-2 inline-flex min-h-11 items-center gap-1 self-start text-[13px] text-gold">
                            View link <ExternalLink className="size-3.5" aria-hidden="true" />
                          </a>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="flex items-center gap-2 font-semibold">
                  <MessageCircleQuestion className="size-4.5" aria-hidden="true" /> Ask {giving.receiver.name} anonymously
                </h3>
                {giving.questions.map((q) => (
                  <div key={q.id} className="rounded-xl bg-card px-4 py-3 text-sm">
                    <p className="font-medium">{q.body}</p>
                    <p className="mt-1 text-muted-foreground">{q.answer ?? "Waiting for an answer…"}</p>
                  </div>
                ))}
                <ActionForm action={askQuestion.bind(null, id)} resetOnSuccess className="flex flex-wrap gap-2">
                  <Label className="flex-[1_1_220px]">
                    <span className="sr-only">Your question</span>
                    <Input name="body" required placeholder="e.g. What size sweater do you wear?" />
                  </Label>
                  <SubmitButton>Send</SubmitButton>
                </ActionForm>
              </div>
            </RevealCard>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <h2 className="text-3xl font-bold">Names aren&apos;t drawn yet</h2>
              <p className="max-w-xs text-muted-foreground">
                You&apos;ll get an email when they are. Meanwhile, add a few ideas to your wishlist.
              </p>
            </div>
          )}
        </Panel>

        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-5 md:gap-6">
          <Panel aria-labelledby="my-wishlist">
            <div className="flex flex-col gap-1">
              <h2 id="my-wishlist" className="text-xl font-semibold">My wishlist</h2>
              <p className="text-sm text-muted-foreground">{c["exchange.wishlistHint"]}</p>
            </div>
            <ul className="flex flex-col gap-2">
              {myWishes.map((w) => (
                <li key={w.id} className="rounded-xl bg-card">
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-3 py-3 pr-1.5 pl-4">
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="font-medium">{w.title}</span>
                        {w.details ? <span className="text-[13px] text-muted-foreground">{w.details}</span> : null}
                      </span>
                      <span className="flex size-11 items-center justify-center text-muted-foreground" aria-hidden="true">
                        <Pencil className="size-4.5" />
                      </span>
                      <span className="sr-only">Edit {w.title}</span>
                    </summary>
                    <div className="flex flex-col gap-3 border-t border-border p-4">
                      <ActionForm action={updateWish.bind(null, id, w.id)} className="flex flex-col gap-3">
                        <WishFields title={w.title} details={w.details} url={w.url} />
                        <SubmitButton variant="outline">Save</SubmitButton>
                      </ActionForm>
                      <ActionButton
                        variant="ghost"
                        className="self-start text-destructive hover:text-destructive"
                        action={deleteWish.bind(null, id, w.id)}
                      >
                        <Trash2 aria-hidden="true" /> Remove
                      </ActionButton>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-seam p-5">
              <h3 className="font-semibold">Add an idea</h3>
              <ActionForm action={addWish.bind(null, id)} resetOnSuccess className="flex flex-col gap-3">
                <WishFields />
                <SubmitButton className="self-start">
                  <Plus aria-hidden="true" /> Add to wishlist
                </SubmitButton>
              </ActionForm>
            </div>
          </Panel>

          {questionsForMe.length > 0 ? (
            <Panel aria-labelledby="questions-for-me">
              <h2 id="questions-for-me" className="text-xl font-semibold">Questions from your Secret Santa</h2>
              {questionsForMe.map((q) => (
                <div key={q.id} className="flex flex-col gap-2 rounded-xl bg-card p-4">
                  <p className="font-medium">{q.body}</p>
                  {q.answer ? (
                    <p className="text-sm text-muted-foreground">You answered: {q.answer}</p>
                  ) : (
                    <ActionForm action={answerQuestion.bind(null, id, q.id)} className="flex flex-wrap gap-2">
                      <Label className="flex-[1_1_200px]">
                        <span className="sr-only">Your answer</span>
                        <Input name="answer" required placeholder="Your answer" />
                      </Label>
                      <SubmitButton variant="outline">Reply</SubmitButton>
                    </ActionForm>
                  )}
                </div>
              ))}
            </Panel>
          ) : null}
        </div>
      </div>
    </>
  );
}

function WishFields({ title, details, url }: { title?: string; details?: string | null; url?: string | null }) {
  return (
    <>
      <Label>
        What would you like?
        <Input name="title" required defaultValue={title} placeholder="e.g. a cozy blanket" />
      </Label>
      <Label>
        Details (optional)
        <Textarea name="details" defaultValue={details ?? ""} placeholder="Size, colour, favourite brand…" className="min-h-16" />
      </Label>
      <Label>
        Link (optional)
        <Input name="url" type="url" defaultValue={url ?? ""} placeholder="https://" />
      </Label>
    </>
  );
}
