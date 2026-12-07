import Link from "next/link";
import { cn } from "@/lib/utils";

export function ExchangeTabs({ id, current }: { id: string; current: "group" | "me" }) {
  const tabs = [
    { key: "group", href: `/exchanges/${id}`, label: "Group & rules" },
    { key: "me", href: `/exchanges/${id}/me`, label: "My match & wishlist" },
  ] as const;
  return (
    <nav aria-label="Exchange sections" className="flex gap-1 rounded-2xl bg-card p-1 self-start">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={current === t.key ? "page" : undefined}
          className={cn(
            "flex min-h-10 items-center rounded-xl px-4 text-sm font-medium no-underline",
            current === t.key ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
