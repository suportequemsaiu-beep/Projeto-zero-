import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/shell/page-header";
import { IconChevronRight, IconHabit, IconNote, IconPalette, IconTarget, IconUser } from "@/components/icons";

export const metadata: Metadata = { title: "Mais" };

const LINKS = [
  { href: "/habitos", label: "Hábitos", hint: "Rotinas e registros", Icon: IconHabit },
  { href: "/metas", label: "Metas", hint: "Objetivos e etapas", Icon: IconTarget },
  { href: "/anotacoes", label: "Anotações", hint: "Notas, pastas e etiquetas", Icon: IconNote },
  { href: "/aparencia", label: "Aparência", hint: "Tema, cores e leitura", Icon: IconPalette },
  { href: "/conta", label: "Conta", hint: "Perfil, senha e sessões", Icon: IconUser },
];

export default function MorePage() {
  return (
    <div className="page">
      <PageHeader title="Mais" />
      <nav className="card card-compact" aria-label="Outras seções">
        <ul className="list">
          {LINKS.map(({ href, label, hint, Icon }) => (
            <li key={href} className="list-item" style={{ padding: 0 }}>
              <Link href={href} className="row" style={{ flex: 1, padding: "0.75rem 0", color: "inherit", textDecoration: "none" }}>
                <Icon width={22} height={22} style={{ color: "var(--c-accent)" }} />
                <span className="list-item-main">
                  <span className="list-item-title">{label}</span>
                  <span className="list-item-meta">{hint}</span>
                </span>
                <IconChevronRight width={18} height={18} className="muted" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
