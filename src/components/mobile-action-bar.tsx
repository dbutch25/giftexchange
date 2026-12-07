/**
 * A bar pinned to the bottom of the screen on phones, for the page's main action,
 * so it's always under your thumb. Hidden from md up, where the action sits in the header.
 * Pages using it render <MobileActionBarSpacer /> so content isn't hidden behind it.
 */
export function MobileActionBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-lg gap-2 *:flex-1">{children}</div>
    </div>
  );
}

export function MobileActionBarSpacer() {
  return <div aria-hidden="true" className="h-16 md:hidden" />;
}
