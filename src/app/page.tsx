import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Gift, Mail, ShieldCheck, Users } from "lucide-react";
import { Garland } from "@/components/festive/garland";
import { Present } from "@/components/festive/present";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { getContent, getPublishedFaqs } from "@/lib/content";
import { getSession } from "@/lib/session";

export default async function HomePage() {
  const [c, faqs, session] = await Promise.all([getContent(), getPublishedFaqs(), getSession()]);
  const steps = [
    { icon: Users, text: c["home.step1"] },
    { icon: ShieldCheck, text: c["home.step2"] },
    { icon: Gift, text: c["home.step3"] },
  ];

  return (
    <div className="min-h-dvh">
      <Garland />
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <Logo />
        <Button asChild variant="outline" size="sm">
          <Link href={session ? "/exchanges" : "/sign-in"}>{session ? "My exchanges" : "Sign in"}</Link>
        </Button>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24">
        <section className="grid items-center gap-10 py-10 md:grid-cols-[1.1fr_1fr] md:py-16">
          <div className="flex flex-col gap-5">
            <span className="text-sm font-semibold uppercase tracking-[0.12em] text-gold">✦ {c["home.eyebrow"]}</span>
            <h1 className="text-5xl leading-[1.02] font-semibold md:text-7xl">{c["home.heading"]}</h1>
            <p className="max-w-prose text-lg leading-relaxed text-muted-foreground">{c["home.subheading"]}</p>
            <div className="pt-2">
              <Button asChild size="lg">
                <Link href={session ? "/exchanges" : "/sign-in"}>
                  <Gift aria-hidden="true" /> {c["home.cta"]}
                </Link>
              </Button>
            </div>
          </div>

          {c["home.heroImage"] ? (
            <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-border">
              <Image src={c["home.heroImage"]} alt="" fill priority className="object-cover" sizes="(min-width: 768px) 45vw, 100vw" />
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="relative flex aspect-4/3 items-end justify-center overflow-hidden rounded-3xl border border-border bg-surface"
              style={{ backgroundImage: "radial-gradient(circle at 50% 35%, rgb(242 193 78 / 0.16), transparent 60%)" }}
            >
              {/* A little stack of presents */}
              <div className="mb-6 flex items-end">
                <Present size={130} className="-mr-6 translate-y-2 -rotate-6 opacity-90" />
                <Present size={210} className="relative z-10" />
                <Present size={110} className="-ml-5 translate-y-3 rotate-6 opacity-90" />
              </div>
            </div>
          )}
        </section>

        <div className="candy-cane mx-auto my-6 max-w-40" aria-hidden="true" />

        <section aria-labelledby="how" className="py-10">
          <h2 id="how" className="mb-6 text-center text-3xl font-semibold">How it works</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, text }, i) => (
              <li key={i} className="relative flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-5 pt-8 pb-6 text-center">
                <span className="absolute -top-4 flex size-8 items-center justify-center rounded-full bg-primary font-display text-sm font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <Icon className="size-7 text-gold" aria-hidden="true" />
                <span className="font-medium">
                  <span className="sr-only">Step {i + 1}: </span>
                  {text}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {faqs.length > 0 ? (
          <section aria-labelledby="faq" className="mx-auto max-w-3xl py-10">
            <h2 id="faq" className="mb-6 text-center text-3xl font-semibold">Questions</h2>
            <div className="flex flex-col gap-3">
              {faqs.map((f) => (
                <details key={f.id} className="group rounded-2xl border border-border bg-card px-5">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium">
                    {f.question}
                    <ChevronDown className="size-5 shrink-0 text-gold transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="pb-4 whitespace-pre-line leading-relaxed text-muted-foreground">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        <Mail className="mr-1.5 inline size-4" aria-hidden="true" />
        Invites and reminders come by email — no app download needed.
      </footer>
    </div>
  );
}
