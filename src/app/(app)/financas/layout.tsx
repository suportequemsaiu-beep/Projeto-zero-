import { Suspense, type ReactNode } from "react";
import { PageHeader } from "@/components/shell/page-header";
import { FinanceNav } from "@/features/finance/components/finance-nav";

export default function FinanceLayout({ children }: { children: ReactNode }) {
  return (
    <div className="page">
      <PageHeader eyebrow="Dinheiro" title="Finanças" description="Controle manual: você registra, o app organiza. Sem conexão com bancos." />
      <Suspense fallback={<div className="tabs" />}>
        <FinanceNav />
      </Suspense>
      {children}
    </div>
  );
}
