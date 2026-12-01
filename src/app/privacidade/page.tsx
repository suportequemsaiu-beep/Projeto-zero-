import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacidade na beta" };

/**
 * Aviso factual para a beta privada. NÃO é a política de privacidade final:
 * o Documento Mestre (§10.3) exige revisão profissional antes do lançamento.
 */
export default function PrivacyBetaPage() {
  return (
    <main className="auth-wrap" id="conteudo">
      <article className="auth-card card stack" style={{ width: "min(100%, 680px)" }}>
        <span className="eyebrow">Beta privada</span>
        <h1 style={{ fontSize: "1.6rem" }}>Como seus dados são tratados nesta beta</h1>
        <p>
          Esta é uma versão de testes, com acesso restrito. A política de privacidade e os termos definitivos
          ainda passarão por revisão profissional antes de qualquer lançamento público.
        </p>
        <h2>O que guardamos</h2>
        <p>
          Seu e-mail, o nome que você informar e o que você criar no app (compromissos, tarefas, hábitos, metas,
          anotações, registros financeiros manuais e preferências de aparência).
        </p>
        <h2>Onde fica</h2>
        <p>
          Num banco de dados Supabase hospedado no Brasil (região sa-east-1). Cada conta só enxerga os próprios
          registros: o banco aplica regras de acesso por usuário (RLS).
        </p>
        <h2>O que não fazemos</h2>
        <p>
          Não vendemos nem compartilhamos seus dados, não usamos anúncios, não conectamos contas bancárias e não
          pedimos senhas de banco.
        </p>
        <h2>Seus controles</h2>
        <p>
          Você pode editar e apagar seus registros e sair da conta em todos os aparelhos. Para pedir a exclusão
          completa da conta durante a beta, fale com o responsável pelo projeto.
        </p>
        <Link href="/" className="btn">
          Voltar
        </Link>
      </article>
    </main>
  );
}
