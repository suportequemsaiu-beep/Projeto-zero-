import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { AppearanceEditor } from "@/components/appearance/appearance-editor";
import { resolveAppearance } from "@/lib/theme/resolve";

export const metadata: Metadata = { title: "Aparência" };

export default async function AppearancePage() {
  const { appearance } = await resolveAppearance();
  return (
    <div className="page">
      <PageHeader
        eyebrow="Personalização"
        title="Aparência"
        description="Escolha o tema, as cores e a leitura que combinam com você. Tudo é salvo na sua conta."
      />
      <AppearanceEditor initial={appearance} />
    </div>
  );
}
