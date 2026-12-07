import Link from "next/link";
import { LayoutList, PencilRuler } from "lucide-react";
import { Garland } from "@/components/festive/garland";
import { Logo } from "@/components/logo";
import { SignOutButton } from "@/components/sign-out-button";
import { requireUser } from "@/lib/session";

/**
 * Phones (most users): a slim sticky header with icon buttons, so content starts near the top.
 * Desktop: a side menu.
 */
export async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const nav = [
    { href: "/exchanges", label: "My exchanges", icon: LayoutList },
    ...(user.role === "ADMIN" ? [{ href: "/admin", label: "Site editor", icon: PencilRuler }] : []),
  ];

  return (
    <>
      {/* ── Phone header ───────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md md:hidden">
        <Garland className="h-6" />
        <div className="flex h-14 items-center justify-between gap-2 px-4">
          <Logo href="/exchanges" />
          <nav aria-label="Main" className="flex items-center">
            {nav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-label={label}
                title={label}
                className="flex size-11 items-center justify-center rounded-xl text-muted-foreground hover:bg-card hover:text-foreground"
              >
                <Icon className="size-5" aria-hidden="true" />
              </Link>
            ))}
            <SignOutButton iconOnly />
          </nav>
        </div>
      </header>

      {/* ── Desktop ────────────────────────────────── */}
      <Garland className="fixed inset-x-0 top-0 z-20 max-md:hidden" />
      <div className="flex min-h-dvh md:pt-6">
        <aside className="sticky top-6 hidden h-[calc(100dvh-1.5rem)] w-64 shrink-0 flex-col gap-7 border-r border-border px-5 py-8 md:flex">
          <div className="px-2">
            <Logo href="/exchanges" />
          </div>
          <nav aria-label="Main" className="flex flex-col gap-1">
            {nav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 text-sm font-medium text-muted-foreground no-underline hover:bg-card hover:text-foreground"
              >
                <Icon className="size-4.5" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-1">
            <p className="truncate px-3 text-xs text-muted-foreground">{user.email}</p>
            <SignOutButton />
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-4 pt-5 pb-10 sm:px-6 md:px-12 md:py-10">
          <div className="mx-auto flex max-w-270 flex-col gap-5 md:gap-7">{children}</div>
        </main>
      </div>
    </>
  );
}
