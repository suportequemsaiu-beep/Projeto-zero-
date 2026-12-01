export type NavIcon =
  | "home"
  | "calendar"
  | "tasks"
  | "habit"
  | "target"
  | "note"
  | "wallet"
  | "palette"
  | "user"
  | "more";

export interface NavItem {
  href: string;
  label: string;
  icon: NavIcon;
}

/** Navegação inferior no celular (Documento Mestre §7.2). */
export const MOBILE_NAV: NavItem[] = [
  { href: "/inicio", label: "Início", icon: "home" },
  { href: "/agenda", label: "Agenda", icon: "calendar" },
  { href: "/tarefas", label: "Tarefas", icon: "tasks" },
  { href: "/financas", label: "Finanças", icon: "wallet" },
  { href: "/mais", label: "Mais", icon: "more" },
];

export const SIDEBAR_NAV: { group?: string; items: NavItem[] }[] = [
  {
    items: [
      { href: "/inicio", label: "Início", icon: "home" },
      { href: "/agenda", label: "Agenda", icon: "calendar" },
      { href: "/tarefas", label: "Tarefas", icon: "tasks" },
      { href: "/habitos", label: "Hábitos", icon: "habit" },
      { href: "/metas", label: "Metas", icon: "target" },
      { href: "/anotacoes", label: "Anotações", icon: "note" },
      { href: "/financas", label: "Finanças", icon: "wallet" },
    ],
  },
  {
    group: "Você",
    items: [
      { href: "/aparencia", label: "Aparência", icon: "palette" },
      { href: "/conta", label: "Conta", icon: "user" },
    ],
  },
];

/** Rotas que pertencem à aba "Mais" no celular. */
export const MORE_ROUTES = ["/mais", "/habitos", "/metas", "/anotacoes", "/aparencia", "/conta"];

export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
