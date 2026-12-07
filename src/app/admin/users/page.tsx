import type { Metadata } from "next";
import { ActionButton } from "@/components/action-button";
import { Badge } from "@/components/ui/card";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { setUserRole } from "../actions";

export const metadata: Metadata = { title: "Users" };

export default async function AdminUsersPage() {
  const me = await requireAdmin();
  const users = await db.user.findMany({ orderBy: { createdAt: "desc" }, take: 500 });

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold">Users</h1>
        <p className="text-muted-foreground">Admins can use the site editor. Everyone else only sees their own exchanges.</p>
      </div>
      <ul className="flex flex-col gap-2">
        {users.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-card px-4 py-2.5">
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-medium">{u.name || "—"}</span>
              <span className="truncate text-[13px] text-muted-foreground">{u.email}</span>
            </span>
            {u.role === "ADMIN" ? <Badge variant="success">Admin</Badge> : null}
            {u.id !== me.id ? (
              <ActionButton
                variant="outline"
                size="sm"
                action={setUserRole.bind(null, u.id, u.role === "ADMIN" ? "USER" : "ADMIN")}
                confirm={u.role === "ADMIN" ? `Remove admin access for ${u.email}?` : `Give ${u.email} access to the site editor?`}
              >
                {u.role === "ADMIN" ? "Remove admin" : "Make admin"}
              </ActionButton>
            ) : (
              <span className="text-xs text-muted-foreground">You</span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
