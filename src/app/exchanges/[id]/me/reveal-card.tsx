"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Present } from "@/components/festive/present";
import { useRevealHydrated, useRevealStore } from "@/stores/reveal-store";
import { markRevealed } from "./actions";

const UNWRAP_MS = 900;

const SPARKLES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const dist = 90 + (i % 3) * 30;
  return {
    x: `${Math.round(Math.cos(angle) * dist)}px`,
    y: `${Math.round(Math.sin(angle) * dist) - 40}px`,
    color: ["#F2C14E", "#FFF7EC", "#E8414F", "#6FD3A8"][i % 4],
    size: 6 + (i % 3) * 3,
  };
});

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
  const [opening, setOpening] = useState(false);

  // Wait for sessionStorage so the match never flashes on screen.
  if (!hydrated) return <div className="min-h-105" aria-busy="true" />;

  if (!open) {
    const unwrap = () => {
      if (opening) return;
      setOpening(true);
      void markRevealed(exchangeId);
      navigator.vibrate?.([12, 40, 24]); // a little buzz on Android phones
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setTimeout(() => {
        show(exchangeId);
        setOpening(false);
      }, reduced ? 0 : UNWRAP_MS);
    };

    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-5 py-2 text-center md:min-h-110 md:gap-6">
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold uppercase tracking-[0.12em] text-gold">✦ Names are drawn ✦</span>
          <h2 className="text-3xl font-semibold md:text-4xl">Your gift is waiting</h2>
        </div>
        <button
          type="button"
          onClick={unwrap}
          aria-label="Unwrap to see who you're buying for"
          className={`relative cursor-pointer rounded-4xl p-2 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-surface ${opening ? "gift-opening" : "gift-idle"}`}
        >
          <Present size={180} className="sm:size-52.5" />
          {opening
            ? SPARKLES.map((s, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="sparkle absolute top-1/2 left-1/2 rounded-full"
                  style={
                    {
                      width: s.size,
                      height: s.size,
                      background: s.color,
                      "--x": s.x,
                      "--y": s.y,
                      animationDelay: `${150 + (i % 4) * 40}ms`,
                    } as React.CSSProperties
                  }
                />
              ))
            : null}
        </button>
        <p className="max-w-xs leading-relaxed text-muted-foreground">{hint}</p>
        <Button onClick={unwrap} disabled={opening} size="lg" className="w-full sm:w-auto">
          Unwrap my gift
        </Button>
      </div>
    );
  }

  return (
    <div className="rise-in flex flex-1 flex-col gap-6">
      {children}
      <Button variant="outline" className="w-full sm:w-auto sm:self-start" onClick={() => hide(exchangeId)}>
        Wrap it back up
      </Button>
    </div>
  );
}
