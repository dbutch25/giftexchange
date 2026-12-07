"use client";
import { useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/form-controls";

const emailSchema = z.email("Enter a valid email");

export function SignInForm({ callbackURL }: { callbackURL: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string>();
  const [email, setEmail] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email.trim());
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    setError(undefined);
    setStatus("sending");
    const { error } = await authClient.signIn.magicLink({
      email: parsed.data,
      callbackURL,
      // An expired or already-used link comes back here with ?error=… so we can explain.
      errorCallbackURL: `/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`,
    });
    if (error) {
      setStatus("idle");
      setError(error.message ?? "Couldn't send the link. Try again.");
    } else {
      setStatus("sent");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-2xl bg-card p-6 text-center">
        <MailCheck className="size-8 text-success" aria-hidden="true" />
        <p className="font-medium">Check your inbox</p>
        <p className="text-sm text-muted-foreground">
          We sent a sign-in link to <strong className="text-foreground">{email}</strong>.
        </p>
        <Button variant="link" onClick={() => setStatus("idle")}>Use a different email</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <Label>
        Email
        <Input
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          enterKeyHint="send"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!error}
        />
      </Label>
      <FieldError>{error}</FieldError>
      <Button type="submit" size="lg" disabled={status === "sending"}>
        {status === "sending" ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        Email me a sign-in link
      </Button>
    </form>
  );
}
