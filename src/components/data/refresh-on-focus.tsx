"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * Sincronização entre aparelhos (MVP online): ao voltar para o app — aba
 * visível de novo, janela focada ou conexão restabelecida — recarrega os dados
 * do servidor. O banco é a fonte da verdade; nada é guardado localmente.
 */
export function RefreshOnFocus({ minIntervalMs = 15_000 }: { minIntervalMs?: number }) {
  const router = useRouter();
  const lastRefresh = useRef(0);
  useEffect(() => {
    lastRefresh.current = Date.now();
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastRefresh.current < minIntervalMs) return;
      lastRefresh.current = Date.now();
      router.refresh();
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [router, minIntervalMs]);
  return null;
}
