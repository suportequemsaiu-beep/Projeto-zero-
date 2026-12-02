import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Finanças" };

/**
 * Finanças — EM PREPARAÇÃO nesta beta.
 *
 * No banco real, o usuário só pode LER as tabelas financeiras (políticas
 * SELECT); gravações dependem de um serviço no servidor que respeite o razão
 * de partidas (financial_entries) validado por funções do schema `private`
 * cujo código não está disponível. Ver docs/REAL_SCHEMA_COMPARISON.md §3.6.
 * A implementação anterior (schema provisório) está no histórico do Git,
 * commit 3c68f7b (src/features/finance e src/app/(app)/financas).
 */
export default async function FinancePage() {
  await requireUser();
  return (
    <div className="page">
      <PageHeader eyebrow="Dinheiro" title="Finanças" description="Controle financeiro manual." />
      <section className="card stack" data-testid="finance-unavailable">
        <h2 className="card-title" style={{ margin: 0 }}>
          Em preparação
        </h2>
        <p style={{ margin: 0 }}>
          O controle financeiro ainda não está disponível nesta versão de testes. Ele precisa de uma etapa extra de segurança no
          servidor para registrar contas e lançamentos com as mesmas regras de conferência do banco de dados.
        </p>
        <p className="muted" style={{ margin: 0 }}>
          Nenhum dado financeiro é pedido ou guardado por enquanto. Os demais módulos funcionam normalmente.
        </p>
      </section>
    </div>
  );
}
