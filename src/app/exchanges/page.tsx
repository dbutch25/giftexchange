import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ChevronRight, Plus } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { SubmitButton } from "@/components/submit-button";
import { Badge, Panel } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { formatDate } from "@/lib/utils";
import { createExchange } from "./actions";

export const metadata: Metadata = { title: "My exchanges" };

export default async function ExchangesPage() {
  const user = await requireUser();
  const exchanges = await db.exchange.findMany({
    where: { OR: [{ organizerId: user.id }, { participants: { some: { userId: user.id } } }] },
    include: { _count: { select: { participants: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <span className="truncate text-sm text-muted-foreground">Hi {user.name || user.email}</span>
        <h1 className="text-3xl font-bold sm:text-4xl">My exchanges</h1>
      </div>

      <div className="flex flex-wrap items-start gap-5 md:gap-6">
        <section aria-label="Your exchanges" className="flex min-w-0 flex-[3_1_380px] flex-col gap-3">
          {exchanges.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-seam p-8 text-center text-muted-foreground">
              No exchanges yet. Start one and invite your group.
            </p>
          ) : (
            exchanges.map((e) => {
              const organizing = e.organizerId === user.id;
              return (
                <Link
                  key={e.id}
                  href={organizing ? `/exchanges/${e.id}` : `/exchanges/${e.id}/me`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-foreground no-underline hover:border-input active:bg-secondary/40 sm:gap-4 sm:p-5"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="line-clamp-2 text-lg leading-snug font-semibold">{e.name}</span>
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-4" aria-hidden="true" /> {formatDate(e.exchangeDate)}
                      </span>
                      <span>{e._count.participants} people</span>
                      {organizing ? <span>You organize</span> : null}
                      <Badge className="sm:hidden" variant={e.status === "DRAWN" ? "success" : "pending"}>
                        {e.status === "DRAWN" ? "Names drawn" : "Setting up"}
                      </Badge>
                    </span>
                  </div>
                  <Badge className="max-sm:hidden" variant={e.status === "DRAWN" ? "success" : "pending"}>
                    {e.status === "DRAWN" ? "Names drawn" : "Setting up"}
                  </Badge>
                  <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              );
            })
          )}
        </section>

        <Panel className="flex-[2_1_300px]" aria-labelledby="new-exchange">
          <h2 id="new-exchange" className="text-lg font-semibold">Start a new exchange</h2>
          <ActionForm action={createExchange} className="flex flex-col gap-3">
            <Label>
              Name
              <Input name="name" required placeholder="Family Gift Exchange 2026" />
            </Label>
            <Label>
              Your name (as others will see it)
              <Input name="yourName" required defaultValue={user.name} />
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <Label>
                Spending limit
                <Input name="budget" placeholder="$50" />
              </Label>
              <Label>
                Exchange day
                <Input name="exchangeDate" type="date" />
              </Label>
            </div>
            <SubmitButton pendingText="Creating…">
              <Plus aria-hidden="true" /> Create exchange
            </SubmitButton>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
