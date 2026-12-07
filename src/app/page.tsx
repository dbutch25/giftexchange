import Image from "next/image";
import Link from "next/link";
import { Gift, Mail, ShieldCheck, Users } from "lucide-react";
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
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-6">
        <Logo />
        <Button asChild variant="outline" size="sm">
          <Link href={session ? "/exchanges" : "/sign-in"}>{session ? "My exchanges" : "Sign in"}</Link>
        </Button>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24">
        <section className="grid items-center gap-10 py-10 md:grid-cols-2 md:py-20">
          <div className="flex flex-col gap-5">
            <span className="text-sm font-semibold uppercase tracking-[0.08em] text-muted-foreground">{c["home.eyebrow"]}</span>
            <h1 className="text-4xl leading-[1.05] font-bold md:text-6xl">{c["home.heading"]}</h1>
            <p className="max-w-prose text-lg leading-relaxed text-muted-foreground">{c["home.subheading"]}</p>
            <div className="pt-2">
              <Button asChild size="lg">
                <Link href={session ? "/exchanges" : "/sign-in"}>
                  <Gift aria-hidden="true" /> {c["home.cta"]}
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-surface">
            {c["home.heroImage"] ? (
              <Image src={c["home.heroImage"]} alt="" fill priority className="object-cover" sizes="(min-width: 768px) 50vw, 100vw" />
            ) : (
              <div className="flex h-full items-center justify-center">
                <span className="flex size-40 items-center justify-center rounded-[32px] bg-primary text-primary-foreground ring-[10px] ring-card">
                  <Gift className="size-20" strokeWidth={1.4} aria-hidden="true" />
                </span>
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="how" className="py-10">
          <h2 id="how" className="mb-6 text-2xl font-bold">How it works</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, text }, i) => (
              <li key={i} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="pt-2 font-medium">
                  <span className="sr-only">Step {i + 1}: </span>
                  {text}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {faqs.length > 0 ? (
          <section aria-labelledby="faq" className="py-10">
            <h2 id="faq" className="mb-6 text-2xl font-bold">Questions</h2>
            <div className="flex flex-col gap-3">
              {faqs.map((f) => (
                <details key={f.id} className="group rounded-2xl border border-border bg-card px-5 py-4">
                  <summary className="cursor-pointer list-none font-medium marker:hidden">{f.question}</summary>
                  <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">{f.answer}</p>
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
