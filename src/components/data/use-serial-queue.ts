"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Fila de gravações: executa uma por vez, na ordem dos toques. Evita que um
 * salvamento antigo chegue ao servidor depois de um mais novo e o sobrescreva.
 * Enquanto houver gravação pendente, avisa antes de fechar/recarregar a aba.
 */
export function useSerialQueue() {
  const tail = useRef<Promise<unknown>>(Promise.resolve());
  const inFlight = useRef(0);
  useEffect(() => {
    const guard = (e: BeforeUnloadEvent) => {
      if (inFlight.current > 0) e.preventDefault();
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, []);
  return useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    inFlight.current++;
    const run = tail.current.then(task);
    tail.current = run.catch(() => undefined);
    return run.finally(() => inFlight.current--);
  }, []);
}
