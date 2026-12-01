import type { ReactNode } from "react";

export function EmptyState({ title, children, action, icon }: { title: string; children?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="empty">
      {icon ? <div className="empty-art">{icon}</div> : null}
      <p className="empty-title">{title}</p>
      {children ? <p style={{ maxWidth: "40ch" }}>{children}</p> : null}
      {action}
    </div>
  );
}
