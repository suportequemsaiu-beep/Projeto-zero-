"use client";

import { useEffect } from "react";

/** Registra o service worker em produção (em dev ele atrapalharia o HMR). */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Sem SW o app continua funcionando normalmente pelo navegador.
    });
  }, []);
  return null;
}
