import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { exportUserData } from "@/features/account/export";

export const dynamic = "force-dynamic";

/**
 * Exportação dos próprios dados (LGPD, art. 18). O usuário vem do JWT
 * validado no servidor; nenhum parâmetro do cliente escolhe de quem são os
 * dados. A resposta nunca é guardada em cache (navegador, CDN ou service
 * worker).
 */
export async function GET() {
  const user = await getSessionUser();
  const noStore = { "Cache-Control": "private, no-store, max-age=0" };
  if (!user) return NextResponse.json({ erro: "Entre na sua conta para exportar seus dados." }, { status: 401, headers: noStore });
  try {
    const db = await createClient();
    const data = await exportUserData(db, user);
    const day = data.geradoEm.slice(0, 10);
    return new NextResponse(JSON.stringify(data, null, 2), {
      headers: {
        ...noStore,
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="projeto-zero-dados-${day}.json"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) {
    console.error("[exportar] falha inesperada", e instanceof Error ? e.name : "erro");
    return NextResponse.json({ erro: "Não foi possível gerar a exportação agora. Tente de novo em instantes." }, { status: 500, headers: noStore });
  }
}
