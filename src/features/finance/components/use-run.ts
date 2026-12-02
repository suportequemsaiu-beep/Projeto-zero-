"use client";

import { useTransition } from "react";
import { useToast } from "@/components/ui/toast";
import type { ActionState } from "@/lib/action-state";

/** Executa uma ação avulsa (arquivar, excluir…) e mostra o resultado. */
export function useRun() {
  const toast = useToast();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionState>, after?: (r: ActionState) => void) =>
    start(async () => {
      const r = await fn();
      if (r.message) toast.show(r.message, { tone: r.ok ? "default" : "error", duration: r.ok ? undefined : 7000 });
      after?.(r);
    });
  return { run, pending };
}
