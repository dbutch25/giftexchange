import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Garland } from "@/components/festive/garland";
import { Logo } from "@/components/logo";
import { getSession } from "@/lib/session";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

/** Only allow redirects back into this site. */
function safeCallback(value: string | string[] | undefined) {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.startsWith("/") && !v.startsWith("//") ? v : "/exchanges";
}

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const callbackURL = safeCallback(params.callbackURL);
  const linkError = params.error ? String(params.error) : null;
  if (await getSession()) redirect(callbackURL);

  return (
    <>
    <Garland className="fixed inset-x-0 top-0 z-10" />
    <main className="flex min-h-dvh flex-col items-center justify-center gap-10 px-6 py-12">
      <Logo />
      <div className="flex w-full max-w-sm flex-col gap-6 rounded-3xl border border-border bg-surface p-7">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">Sign in</h1>
          <p className="text-muted-foreground">We&apos;ll email you a link — no password needed.</p>
          {linkError ? (
            <p role="alert" className="rounded-xl bg-card px-4 py-3 text-sm text-gold">
              That sign-in link has expired or was already used. Enter your email and we&apos;ll send a fresh one.
            </p>
          ) : null}
        </div>
        <SignInForm callbackURL={callbackURL} />
      </div>
    </main>
    </>
  );
}
