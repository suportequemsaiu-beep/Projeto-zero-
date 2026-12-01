import type { ReactNode } from "react";

export function Alert({
  tone = "info",
  children,
}: {
  tone?: "info" | "danger" | "success" | "warning";
  children: ReactNode;
}) {
  const cls = tone === "info" ? "alert" : `alert alert-${tone}`;
  return (
    <div className={cls} role={tone === "danger" ? "alert" : "status"}>
      <div>{children}</div>
    </div>
  );
}
