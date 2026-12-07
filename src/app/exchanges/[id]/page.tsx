import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Ban, Check, Gift, Plus, RotateCcw, Send, Trash2, TriangleAlert, UserX } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { ActionForm } from "@/components/action-form";
import { ExchangeTabs } from "@/components/exchange-tabs";
import { MobileActionBar, MobileActionBarSpacer } from "@/components/mobile-action-bar";
import { SubmitButton } from "@/components/submit-button";
import { Avatar, Badge, Card, Panel } from "@/components/ui/card";
import { Checkbox, Input, Label, NativeSelect } from "@/components/ui/form-controls";
import { getContent } from "@/lib/content";
import { db } from "@/lib/db";
import { isDrawPossible } from "@/lib/draw";
import { requireUser } from "@/lib/session";
import { formatDate, tint } from "@/lib/utils";
import {
  addExclusion,
  addParticipant,
  deleteExchange,
  removeExclusion,
  removeParticipant,
  resendInvite,
  resetDraw,
  runDraw,
  updateExchange,
} from "../actions";

export const metadata: Metadata = { title: "Organizer" };

export default async function OrganizerPage({ params }: PageProps<"/exchanges/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/exchanges/${id}`);

  const exchange = await db.exchange.findUnique({
    where: { id },
    include: {
      participants: {
        orderBy: { createdAt: "asc" },
        include: { _count: { select: { wishItems: true } }, givingTo: { select: { revealedAt: true } } },
      },
      exclusions: { include: { a: true, b: true }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!exchange) notFound();
  if (exchange.organizerId !== user.id) {
    // Participants only get their own view.
    if (exchange.participants.some((p) => p.userId === user.id)) redirect(`/exchanges/${id}/me`);
    notFound();
  }

  const c = await getContent();
  const { participants, exclusions } = exchange;
  const drawn = exchange.status === "DRAWN";
  const joined = participants.filter((p) => p.userId).length;
  const revealed = participants.filter((p) => p.givingTo?.revealedAt).length;
  const possible = isDrawPossible(
    participants.map((p) => p.id),
    exclusions.map((e) => ({ a: e.aId, b: e.bId, bothWays: e.bothWays })),
  );
  const dateValue = exchange.exchangeDate?.toISOString().slice(0, 10) ?? "";

  const mainAction = drawn ? (
    <ActionButton
      variant="outline"
      size="lg"
      action={resetDraw.bind(null, id)}
      confirm="Reset the draw? Everyone's match will be cleared and you can draw again."
    >
      <RotateCcw aria-hidden="true" /> Reset draw
    </ActionButton>
  ) : (
    <ActionButton
      size="lg"
      action={runDraw.bind(null, id)}
      disabled={!possible}
      confirm={`Draw names for ${participants.length} people? Everyone will be emailed.`}
    >
      <Gift aria-hidden="true" /> Draw names
    </ActionButton>
  );

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Organizer</span>
          <h1 className="text-3xl leading-[1.05] font-bold sm:text-4xl md:text-[44px]">{exchange.name}</h1>
        </div>
        <div className="max-md:hidden">{mainAction}</div>
      </div>

      <ExchangeTabs id={id} current="group" />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-[repeat(auto-fit,minmax(180px,1fr))]">
        <Stat label="Spending limit" value={exchange.budget ?? "Not set"} />
        <Stat label="Exchange day" value={formatDate(exchange.exchangeDate)} />
        <Stat label="Joined" value={`${joined} of ${participants.length}`} />
        {drawn ? <Stat label="Seen their match" value={`${revealed} of ${participants.length}`} /> : null}
      </div>

      <div className="flex flex-wrap items-start gap-5 md:gap-6">
        <Panel className="flex-[3_1_420px]" aria-labelledby="whos-in">
          <h2 id="whos-in" className="text-lg font-semibold">Who&apos;s in</h2>
          <ul className="flex flex-col">
            {participants.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 border-t border-border py-3 sm:flex-row sm:items-center sm:gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar name={p.name} color={tint(p.id)} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">
                      {p.name}
                      {p.userId === user.id ? <span className="text-muted-foreground"> (you)</span> : null}
                    </span>
                    <span className="truncate text-[13px] text-muted-foreground">{p.email}</span>
                  </span>
                </div>
                <div className="flex items-center gap-3 pl-12.5 sm:pl-0">
                  {drawn ? (
                    <Badge variant={p.givingTo?.revealedAt ? "success" : "pending"}>
                      {p.givingTo?.revealedAt ? "Seen match" : "Not seen yet"}
                    </Badge>
                  ) : (
                    <Badge variant={p.userId ? "default" : "pending"}>{p.userId ? "Joined" : "Invited"}</Badge>
                  )}
                  <span className="text-[13px] whitespace-nowrap text-muted-foreground">
                    {p._count.wishItems} {p._count.wishItems === 1 ? "wish" : "wishes"}
                  </span>
                  {p.userId !== user.id ? (
                    <span className="ml-auto flex">
                      <ActionButton
                        variant="ghost"
                        size="icon"
                        aria-label={`Resend email to ${p.name}`}
                        action={resendInvite.bind(null, id, p.id)}
                      >
                        <Send aria-hidden="true" />
                      </ActionButton>
                      {!drawn ? (
                        <ActionButton
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${p.name}`}
                          action={removeParticipant.bind(null, id, p.id)}
                          confirm={`Remove ${p.name} from the exchange?`}
                        >
                          <UserX aria-hidden="true" />
                        </ActionButton>
                      ) : null}
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>

          {!drawn ? (
            <ActionForm action={addParticipant.bind(null, id)} resetOnSuccess className="flex flex-wrap items-end gap-2 border-t border-border pt-4">
              <Label className="flex-[1_1_140px]">
                Name
                <Input name="name" required autoComplete="off" enterKeyHint="next" />
              </Label>
              <Label className="flex-[2_1_200px]">
                Email
                <Input name="email" type="email" required inputMode="email" autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="send" />
              </Label>
              <SubmitButton variant="dashed" pendingText="Inviting…" className="max-sm:w-full">
                <Plus aria-hidden="true" /> Add &amp; invite
              </SubmitButton>
            </ActionForm>
          ) : null}
          <p className="text-[13px] text-muted-foreground">{c["exchange.privacyNote"]}</p>
        </Panel>

        <div className="flex min-w-0 flex-[2_1_300px] flex-col gap-5 md:gap-6">
          <Panel aria-labelledby="rules">
            <div className="flex flex-col gap-1">
              <h2 id="rules" className="text-lg font-semibold">Who can&apos;t draw who</h2>
              <p className="text-sm text-muted-foreground">Keep couples apart, or stop last year&apos;s pairs repeating.</p>
            </div>
            {exclusions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No rules yet — anyone can draw anyone.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {exclusions.map((e) => (
                  <li key={e.id} className="flex items-center gap-2.5 rounded-xl bg-card py-1.5 pr-1.5 pl-4">
                    <span className="flex flex-1 items-center gap-2 font-medium">
                      {e.a.name} <Ban className="size-4 text-muted-foreground" aria-label="can't draw" /> {e.b.name}
                    </span>
                    <span className="text-xs text-muted-foreground">{e.bothWays ? "Both ways" : "One way"}</span>
                    {!drawn ? (
                      <ActionButton
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove rule ${e.a.name} and ${e.b.name}`}
                        action={removeExclusion.bind(null, id, e.id)}
                      >
                        <Trash2 aria-hidden="true" />
                      </ActionButton>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            {!drawn && participants.length >= 2 ? (
              <ActionForm action={addExclusion.bind(null, id)} resetOnSuccess className="flex flex-col gap-3">
                <div className="flex flex-wrap items-end gap-2">
                  <Label className="flex-[1_1_110px]">
                    This person
                    <NativeSelect name="aId" required defaultValue="">
                      <option value="" disabled>Choose…</option>
                      {participants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </NativeSelect>
                  </Label>
                  <Label className="flex-[1_1_110px]">
                    Can&apos;t draw
                    <NativeSelect name="bId" required defaultValue="">
                      <option value="" disabled>Choose…</option>
                      {participants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </NativeSelect>
                  </Label>
                </div>
                <label className="flex min-h-11 items-center gap-2.5 text-sm">
                  <Checkbox name="bothWays" value="true" defaultChecked /> Apply both ways
                </label>
                <SubmitButton variant="accent">Add rule</SubmitButton>
              </ActionForm>
            ) : null}
            {!drawn ? (
              possible ? (
                <p className="flex items-start gap-2.5 text-[13px] text-secondary-foreground">
                  <Check className="mt-px size-4.5 shrink-0 text-success" aria-hidden="true" />
                  A valid draw is possible. Nobody will ever draw themselves.
                </p>
              ) : (
                <p role="alert" className="flex items-start gap-2.5 text-[13px] text-destructive">
                  <TriangleAlert className="mt-px size-4.5 shrink-0" aria-hidden="true" />
                  {participants.length < 3
                    ? "Add at least 3 people to draw names."
                    : "These rules leave someone with nobody to draw. Remove a rule or add people."}
                </p>
              )
            ) : null}
          </Panel>

          <Panel aria-labelledby="details">
            <h2 id="details" className="text-lg font-semibold">Details</h2>
            <ActionForm action={updateExchange.bind(null, id)} className="flex flex-col gap-3">
              <Label>
                Name
                <Input name="name" required defaultValue={exchange.name} />
              </Label>
              <div className="grid grid-cols-2 gap-3">
                <Label>
                  Spending limit
                  <Input name="budget" defaultValue={exchange.budget ?? ""} placeholder="$50" />
                </Label>
                <Label>
                  Exchange day
                  <Input name="exchangeDate" type="date" defaultValue={dateValue} />
                </Label>
              </div>
              <SubmitButton variant="outline">Save details</SubmitButton>
            </ActionForm>
            <ActionButton
              variant="ghost"
              className="self-start text-destructive hover:text-destructive"
              action={deleteExchange.bind(null, id)}
              confirm={`Delete ${exchange.name} for everyone? This can't be undone.`}
            >
              <Trash2 aria-hidden="true" /> Delete exchange
            </ActionButton>
          </Panel>
        </div>
      </div>
      <MobileActionBarSpacer />
      <MobileActionBar>{mainAction}</MobileActionBar>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="flex flex-col gap-1 px-4 py-3 sm:gap-1.5 sm:px-5 sm:py-4">
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <span className="truncate text-xl font-semibold sm:text-2xl">{value}</span>
    </Card>
  );
}
