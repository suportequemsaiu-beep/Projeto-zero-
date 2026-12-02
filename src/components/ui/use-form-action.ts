"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { useToast } from "./toast";

/**
 * useActionState + toast de sucesso + callback ao concluir. Erros de campo
 * ficam no formulário; erro geral vira toast.
 *
 * O 4º item (`version`) muda a cada resposta da action. O React 19 reseta o
 * <form> depois da action; campos <select> só leem `defaultValue` na
 * montagem, então use `key={version}` neles para que voltem ao valor atual
 * (senão o select volta à 1ª opção e o formulário grava o valor errado).
 */
export function useFormAction(
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>,
  opts: { onSuccess?: (state: ActionState) => void; successToast?: boolean } = {},
) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const toast = useToast();
  const last = useRef<ActionState>(initialActionState);
  const { onSuccess, successToast = true } = opts;
  const [seen, setSeen] = useState(state);
  const [version, setVersion] = useState(0);
  if (seen !== state) {
    setSeen(state);
    setVersion(version + 1);
  }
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
  return [state, formAction, pending, version] as const;
}
