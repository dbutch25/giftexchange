import { AppShell } from "@/components/app-shell";
import { AdminTabs } from "./admin-tabs";
import { requireAdmin } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <AppShell>
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Site editor</span>
        <AdminTabs />
      </div>
      {children}
    </AppShell>
  );
}
