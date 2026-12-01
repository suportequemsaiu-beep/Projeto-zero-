import type { Metadata } from "next";

export const metadata: Metadata = { title: "Configuração pendente" };

export default function ConfigPendingPage() {
  return (
    <main className="auth-wrap" id="conteudo">
      <div className="auth-card card stack">
        <h1 style={{ fontSize: "1.5rem" }}>Configuração pendente</h1>
        <p>
          O app ainda não foi conectado ao Supabase. Defina <code>NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
          <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> no ambiente (veja <code>docs/SETUP.md</code>).
        </p>
      </div>
    </main>
  );
}
