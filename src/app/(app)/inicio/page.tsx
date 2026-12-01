import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Início" };

export default async function HomePage() {
  const user = await requireUser();
  return (
    <div className="page">
      <PageHeader eyebrow="Painel" title={`Olá, ${user.displayName ?? "por aqui"}`} />
    </div>
  );
}
