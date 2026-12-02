"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const TABS = [
  { href: "/financas", label: "Resumo" },
  { href: "/financas/lancamentos", label: "Lançamentos" },
  { href: "/financas/contas", label: "Contas e cartões" },
  { href: "/financas/orcamentos", label: "Orçamentos" },
  { href: "/financas/reservas", label: "Reservas" },
  { href: "/financas/categorias", label: "Categorias" },
];

/** Abas do financeiro; preserva o mês selecionado. */
export function FinanceNav() {
  const pathname = usePathname();
  const mes = useSearchParams().get("mes");
  return (
    <nav className="tabs" aria-label="Seções do financeiro">
      {TABS.map((t) => (
        <Link key={t.href} href={mes && !t.href.includes("contas") && !t.href.includes("categorias") && !t.href.includes("reservas") ? `${t.href}?mes=${mes}` : t.href} aria-current={pathname === t.href ? "page" : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
