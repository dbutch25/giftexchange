"use client";
import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type RevealState = {
  /** Exchanges whose match is currently shown in this tab. */
  open: Record<string, boolean>;
  show: (exchangeId: string) => void;
  hide: (exchangeId: string) => void;
};

/**
 * Remembers whether you've unwrapped your match, per exchange, for this browser tab only
 * (sessionStorage), so a refresh doesn't re-wrap it but a shared computer forgets it.
 */
export const useRevealStore = create<RevealState>()(
  persist(
    (set) => ({
      open: {},
      show: (id) => set((s) => ({ open: { ...s.open, [id]: true } })),
      hide: (id) => set((s) => ({ open: { ...s.open, [id]: false } })),
    }),
    { name: "gift-reveal", storage: createJSONStorage(() => sessionStorage) },
  ),
);

/** True once sessionStorage has been read, so the match never flashes on screen. */
export function useRevealHydrated() {
  return useSyncExternalStore(
    (cb) => useRevealStore.persist.onFinishHydration(cb),
    () => useRevealStore.persist.hasHydrated(),
    () => false,
  );
}
