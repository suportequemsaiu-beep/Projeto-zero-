import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/icons";
import { getPublicSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export default async function Landing() {
  if (getPublicSupabaseEnv()) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (data?.claims?.sub) redirect("/inicio");
  }
  return (
    <main className="auth-wrap" id="conteudo">
      <div className="auth-card" style={{ width: "min(100%, 560px)" }}>
        <div className="auth-brand">
          <BrandMark />
          <span className="eyebrow">Beta privada</span>
          <h1>Projeto Zero</h1>
          <span className="ornament ornament-title" aria-hidden="true" />
          <p className="muted" style={{ maxWidth: "34ch" }}>
            Agenda, tarefas, hábitos, metas, anotações e finanças — num só lugar, do seu jeito.
          </p>
        </div>
        <div className="card stack">
          <Link className="btn btn-primary btn-block" href="/entrar">
            Entrar
          </Link>
          <Link className="btn btn-block" href="/cadastro">
            Criar conta
          </Link>
        </div>
        <p className="auth-foot">
          Versão de testes. <Link href="/privacidade">Como tratamos seus dados na beta</Link>.
        </p>
      </div>
    </main>
  );
}
