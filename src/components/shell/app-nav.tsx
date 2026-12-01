"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/icons";
import { MOBILE_NAV, MORE_ROUTES, SIDEBAR_NAV, isActive } from "./nav-config";
import { NavIcon } from "./nav-icon";

export function Sidebar({ footer }: { footer?: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <aside className="sidebar" aria-label="Navegação principal">
      <Link href="/inicio" className="sidebar-brand" aria-label="Projeto Zero — início">
        <BrandMark />
        <span className="brand-name">Projeto Zero</span>
      </Link>
      {SIDEBAR_NAV.map((section, i) => (
        <nav key={i} className="sidebar-nav" aria-label={section.group ?? "Módulos"}>
          {section.group ? <span className="sidebar-group eyebrow">{section.group}</span> : null}
          {section.items.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined}>
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      ))}
      {footer ? <div className="sidebar-foot">{footer}</div> : null}
    </aside>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      {MOBILE_NAV.map((item) => {
        const active =
          item.href === "/mais"
            ? MORE_ROUTES.some((r) => isActive(pathname, r))
            : isActive(pathname, item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
            <NavIcon name={item.icon} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
