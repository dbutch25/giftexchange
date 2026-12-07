import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card" className={cn("rounded-2xl border border-border bg-card p-4", className)} {...props} />;
}

/** Larger panel used on desktop layouts. */
export function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="panel"
      className={cn("flex min-w-0 flex-col gap-4 rounded-3xl border border-border bg-surface p-5 md:p-7", className)}
      {...props}
    />
  );
}

export function Badge({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"span"> & { variant?: "default" | "pending" | "success" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        variant === "default" && "bg-secondary text-secondary-foreground",
        variant === "pending" && "border border-[#6B5A24] text-primary",
        variant === "success" && "bg-success/15 text-success",
        className,
      )}
      {...props}
    />
  );
}

export function Avatar({ name, color, size = 38 }: { name: string; color: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-full font-semibold text-background"
      style={{ width: size, height: size, background: color, fontSize: size * 0.38 }}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
