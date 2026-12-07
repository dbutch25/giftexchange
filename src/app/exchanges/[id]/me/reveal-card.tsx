"use client";
import { Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRevealHydrated, useRevealStore } from "@/stores/reveal-store";
import { markRevealed } from "./actions";

export function RevealCard({
  exchangeId,
  hint,
  children,
}: {
  exchangeId: string;
  hint: string;
  children: React.ReactNode;
}) {
  const open = useRevealStore((s) => s.open[exchangeId] ?? false);
  const show = useRevealStore((s) => s.show);
  const hide = useRevealStore((s) => s.hide);
  const hydrated = useRevealHydrated();

  if (!hydrated) return <div className="min-h-[420px]" aria-busy="true" />;

  if (!open) {
    return (
      <div className="flex min-h-[420px] flex-1 flex-col items-center justify-center gap-7 text-center">
        <h2 className="text-3xl font-bold">Names are drawn!</h2>
        <button
          type="button"
          onClick={() => {
            show(exchangeId);
            void markRevealed(exchangeId);
          }}
          aria-label="Unwrap to see who you're buying for"
          className="flex size-52 cursor-pointer items-center justify-center rounded-[36px] bg-primary text-primary-foreground ring-[10px] ring-card transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ring"
        >
          <Gift className="size-24" strokeWidth={1.4} aria-hidden="true" />
        </button>
        <p className="max-w-xs leading-relaxed text-muted-foreground">{hint}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      {children}
      <Button variant="outline" className="self-start" onClick={() => hide(exchangeId)}>
        Hide it again
      </Button>
    </div>
  );
}
