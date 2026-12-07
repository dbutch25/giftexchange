"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function SignOutButton({ iconOnly = false }: { iconOnly?: boolean }) {
  const router = useRouter();
  const signOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };
  if (iconOnly) {
    return (
      <Button variant="ghost" size="icon" aria-label="Sign out" title="Sign out" onClick={signOut}>
        <LogOut className="size-5" aria-hidden="true" />
      </Button>
    );
  }
  return (
    <Button variant="ghost" className="justify-start" onClick={signOut}>
      <LogOut aria-hidden="true" /> Sign out
    </Button>
  );
}
