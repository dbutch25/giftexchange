import Link from "next/link";
import { LayoutList, PencilRuler } from "lucide-react";
import { Garland } from "@/components/festive/garland";
import { Logo } from "@/components/logo";
import { SignOutButton } from "@/components/sign-out-button";
import { requireUser } from "@/lib/session";

/** Side menu on desktop; it wraps above the content on narrow screens. */
export async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const nav = [
    { href: "/exchanges", label: "My exchanges", icon: LayoutList },
    ...(user.role === "ADMIN" ? [{ href: "/admin", label: "Site editor", icon: PencilRuler }] : []),
  ];

  return (
    <>
    <Garland className="fixed inset-x-0 top-0 z-20" />
    <div className="flex min-h-dvh flex-wrap pt-6">
      <aside className="flex w-full flex-col gap-4 border-b border-border px-5 py-5 md:sticky md:top-6 md:h-[calc(100dvh-1.5rem)] md:w-64 md:gap-7 md:border-r md:border-b-0 md:py-8">
        <div className="px-2">
          <Logo href="/exchanges" />
        </div>
        <nav aria-label="Main" className="flex flex-wrap gap-1 md:flex-col">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 text-sm font-medium text-muted-foreground no-underline hover:bg-card hover:text-foreground"
            >
              <Icon className="size-[18px]" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto hidden flex-col gap-1 md:flex">
          <p className="truncate px-3 text-xs text-muted-foreground">{user.email}</p>
          <SignOutButton />
        </div>
      </aside>
      <main className="min-w-0 flex-[999_1_560px] px-5 py-8 md:px-12 md:py-10">
        <div className="mx-auto flex max-w-[1080px] flex-col gap-7">{children}</div>
        <div className="mt-10 md:hidden">
          <SignOutButton />
        </div>
      </main>
    </div>
    </>
  );
}
