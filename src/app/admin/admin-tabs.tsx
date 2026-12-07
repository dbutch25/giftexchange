"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/content", label: "Page content" },
  { href: "/admin/faqs", label: "FAQs" },
  { href: "/admin/exchanges", label: "Exchanges" },
  { href: "/admin/users", label: "Users" },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Site editor" className="-mx-4 mt-2 flex gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:self-start sm:rounded-2xl sm:bg-card sm:p-1">
      {TABS.map((t) => {
        const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 shrink-0 items-center rounded-xl px-4 text-sm font-medium whitespace-nowrap no-underline",
              active ? "bg-secondary text-foreground" : "bg-card text-muted-foreground hover:text-foreground sm:bg-transparent",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
