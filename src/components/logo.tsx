import Link from "next/link";
import { Gift } from "lucide-react";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 no-underline text-foreground">
      <span className="flex size-9 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
        <Gift className="size-5" aria-hidden="true" />
      </span>
      <span className="font-display text-lg font-bold">Gift Exchange</span>
    </Link>
  );
}
