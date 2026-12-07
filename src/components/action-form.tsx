"use client";
import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/validation";

type Action = (prev: ActionResult | null, formData: FormData) => Promise<ActionResult>;

/**
 * A <form> wired to a server action: shows errors inline and as a toast,
 * and optionally resets itself after success.
 */
export function ActionForm({
  action,
  children,
  resetOnSuccess = false,
  confirm,
  className,
  ...props
}: Omit<React.ComponentProps<"form">, "action"> & {
  action: Action;
  resetOnSuccess?: boolean;
  confirm?: string;
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      if (state.message) toast.success(state.message);
      if (resetOnSuccess) ref.current?.reset();
    } else {
      toast.error(state.error);
    }
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={ref}
      action={formAction}
      className={className}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      {...props}
    >
      {children}
      {state && !state.ok ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
