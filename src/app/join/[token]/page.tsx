import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Garland } from "@/components/festive/garland";
import { Logo } from "@/components/logo";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { createDirectSignInUrl } from "@/lib/auth";
import { db } from "@/lib/db";
import { claimInvite } from "@/lib/invite";
import { getSession } from "@/lib/session";
import { formatDate } from "@/lib/utils";
import { joinExchange } from "./actions";

export const metadata: Metadata = { title: "Join exchange" };

export default async function JoinPage({ params }: PageProps<"/join/[token]">) {
  const { token } = await params;
  const participant = await db.participant.findUnique({
    where: { inviteToken: token },
    include: { exchange: { include: { organizer: { select: { name: true } } } } },
  });
  if (!participant) notFound();

  const joinPath = `/join/${token}`;
  const session = await getSession();

  if (!session) {
    // The invite was emailed to this person, so opening it signs them in directly —
    // as the account already linked to this invite, or else the invited email.
    const linked = participant.userId ? await db.user.findUnique({ where: { id: participant.userId } }) : null;
    const email = linked?.email ?? participant.email;
    const account = linked ?? (await db.user.findUnique({ where: { email } }));
    // Admins (site editor access) always use a normal emailed sign-in link.
    if (account?.role === "ADMIN") redirect(`/sign-in?callbackURL=${encodeURIComponent(joinPath)}`);
    redirect(await createDirectSignInUrl({ email, name: participant.name, callbackURL: joinPath }));
  }

  const { exchange } = participant;
  const meHref = `/exchanges/${exchange.id}/me`;

  // Already yours: go straight in.
  if (participant.userId === session.user.id) redirect(meHref);

  // Signed in with the invited email and the seat is free: join automatically.
  if (!participant.userId && session.user.email.toLowerCase() === participant.email.toLowerCase()) {
    await claimInvite(participant.id, session.user);
    redirect(meHref);
  }

  return (
    <>
    <Garland className="fixed inset-x-0 top-0 z-10" />
    <main className="flex min-h-dvh flex-col items-center justify-center gap-10 px-6 py-12">
      <Logo />
      <div className="flex w-full max-w-md flex-col gap-5 rounded-3xl border border-border bg-surface p-7 text-center">
        {participant.userId ? (
          <>
            <h1 className="text-3xl font-bold">This invite is taken</h1>
            <p className="text-muted-foreground">
              Someone already joined {exchange.name} with this link. If that wasn&apos;t you, ask the organizer to resend your invite.
            </p>
            <Button asChild variant="outline">
              <Link href="/exchanges">Go to my exchanges</Link>
            </Button>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-bold">Join {exchange.name}</h1>
            <p className="text-muted-foreground">
              {exchange.organizer.name || "The organizer"} added you as <strong className="text-foreground">{participant.name}</strong>.
              {exchange.exchangeDate ? ` Gifts are exchanged on ${formatDate(exchange.exchangeDate)}.` : ""}
              {exchange.budget ? ` Spending limit: ${exchange.budget}.` : ""}
            </p>
            <p className="text-sm text-muted-foreground">Signed in as {session.user.email}</p>
            <form action={joinExchange.bind(null, token)}>
              <SubmitButton size="lg" className="w-full">Join as {participant.name}</SubmitButton>
            </form>
          </>
        )}
      </div>
    </main>
    </>
  );
}
