"use client";

import { useActionState, useEffect, useRef } from "react";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { useToast } from "./toast";

/**
 * useActionState + toast de sucesso + callback ao concluir. Erros de campo
 * ficam no formulário; erro geral vira toast.
 */
export function useFormAction(
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>,
  opts: { onSuccess?: (state: ActionState) => void; successToast?: boolean } = {},
) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const toast = useToast();
  const last = useRef<ActionState>(initialActionState);
  const { onSuccess, successToast = true } = opts;
  useEffect(() => {
    if (state === last.current) return;
    last.current = state;
    if (state.ok) {
      if (successToast && state.message) toast.show(state.message);
      onSuccess?.(state);
    } else if (state.message && !state.fieldErrors) {
      toast.show(state.message, { tone: "error" });
    }
  }, [state, toast, onSuccess, successToast]);
  return [state, formAction, pending] as const;
}
