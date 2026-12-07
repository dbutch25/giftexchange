import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { Badge } from "@/components/ui/card";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { adminDeleteExchange } from "../actions";

export const metadata: Metadata = { title: "Exchanges" };

/** Admins can see and remove exchanges, but never who drew whom. */
export default async function AdminExchangesPage() {
  const exchanges = await db.exchange.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { organizer: { select: { email: true } }, _count: { select: { participants: true } } },
  });

  return (
    <>
      <h1 className="text-4xl font-bold">Exchanges</h1>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-card text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Organizer</th>
              <th className="px-4 py-3 font-medium">People</th>
              <th className="px-4 py-3 font-medium">Day</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {exchanges.map((e) => (
              <tr key={e.id} className="border-t border-border">
                <td className="px-4 py-2 font-medium">{e.name}</td>
                <td className="px-4 py-2 text-muted-foreground">{e.organizer.email}</td>
                <td className="px-4 py-2">{e._count.participants}</td>
                <td className="px-4 py-2">{formatDate(e.exchangeDate)}</td>
                <td className="px-4 py-2">
                  <Badge variant={e.status === "DRAWN" ? "success" : "pending"}>{e.status === "DRAWN" ? "Drawn" : "Setting up"}</Badge>
                </td>
                <td className="px-2 py-1 text-right">
                  <ActionButton
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${e.name}`}
                    action={adminDeleteExchange.bind(null, e.id)}
                    confirm={`Delete ${e.name}? This can't be undone.`}
                  >
                    <Trash2 aria-hidden="true" />
                  </ActionButton>
                </td>
              </tr>
            ))}
            {exchanges.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No exchanges yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
