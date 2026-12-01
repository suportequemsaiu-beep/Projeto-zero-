import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/sign-in-form";
import { safeNextPath } from "@/lib/routes";

export const metadata: Metadata = { title: "Entrar" };

const NOTICES: Record<string, string> = {
  saiu: "Você saiu da sua conta neste aparelho.",
  confirmado: "E-mail confirmado. Agora é só entrar.",
  senha: "Senha alterada. Entre com a nova senha.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? safeNextPath(sp.next) : undefined;
  const noticeKey = Object.keys(NOTICES).find((k) => sp[k] !== undefined);
  const error = typeof sp.erro === "string" ? sp.erro : undefined;
  return (
    <>
      {error ? (
        <div className="alert alert-danger" role="alert">
          {error === "link" ? "Este link expirou ou já foi usado. Solicite um novo." : "Não foi possível concluir o acesso."}
        </div>
      ) : null}
      <SignInForm next={next} notice={noticeKey ? NOTICES[noticeKey] : undefined} />
    </>
  );
}
