import type { Metadata } from "next";
import { BrandMark } from "@/components/icons";
import { RetryButton } from "@/components/pwa/retry-button";

export const metadata: Metadata = { title: "Sem conexão" };
export const dynamic = "force-static";

/** Página pública e estática exibida pelo service worker quando não há rede. */
export default function OfflinePage() {
  return (
    <main className="auth-wrap" id="conteudo">
      <div className="auth-card">
        <div className="auth-brand">
          <BrandMark />
          <h1 style={{ fontSize: "1.6rem" }}>Você está sem conexão</h1>
          <p className="muted">
            O Projeto Zero precisa de internet para carregar e salvar seus dados com segurança. Assim que a
            conexão voltar, tente de novo.
          </p>
        </div>
        <RetryButton />
      </div>
    </main>
  );
}
