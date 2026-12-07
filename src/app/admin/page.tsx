import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Site editor" };

export default async function AdminHome() {
  const [users, exchanges, drawn, faqs, edits] = await Promise.all([
    db.user.count(),
    db.exchange.count(),
    db.exchange.count({ where: { status: "DRAWN" } }),
    db.faq.count(),
    db.siteContent.findMany({ orderBy: { updatedAt: "desc" }, take: 5, include: { updatedBy: { select: { email: true } } } }),
  ]);
  const stats = [
    { label: "People signed up", value: users, href: "/admin/users" },
    { label: "Exchanges", value: exchanges, href: "/admin/exchanges" },
    { label: "Names drawn", value: drawn, href: "/admin/exchanges" },
    { label: "FAQs", value: faqs, href: "/admin/faqs" },
  ];

  return (
    <>
      <h1 className="text-4xl font-bold">Overview</h1>
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="text-foreground no-underline">
            <Card className="flex flex-col gap-1.5 px-5 py-4 hover:border-input">
              <span className="text-[13px] text-muted-foreground">{s.label}</span>
              <span className="text-2xl font-semibold">{s.value}</span>
            </Card>
          </Link>
        ))}
      </div>
      <section aria-labelledby="recent" className="flex flex-col gap-3">
        <h2 id="recent" className="text-lg font-semibold">Recent content edits</h2>
        {edits.length === 0 ? (
          <p className="text-muted-foreground">
            Nothing edited yet. <Link href="/admin/content">Edit page content</Link> to change the site&apos;s wording and images.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {edits.map((e) => (
              <li key={e.key} className="flex flex-wrap justify-between gap-2 rounded-xl bg-card px-4 py-3 text-sm">
                <code className="text-secondary-foreground">{e.key}</code>
                <span className="text-muted-foreground">
                  {e.updatedBy?.email ?? "Unknown"} · {e.updatedAt.toLocaleString("en-CA")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
