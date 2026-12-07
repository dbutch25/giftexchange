import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-4xl font-bold">Not found</h1>
      <p className="max-w-sm text-muted-foreground">This page doesn&apos;t exist, or it belongs to an exchange you&apos;re not part of.</p>
      <Button asChild variant="outline">
        <Link href="/exchanges">Go to my exchanges</Link>
      </Button>
    </main>
  );
}
