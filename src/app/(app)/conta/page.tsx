import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/shell/page-header";
import { ChangePasswordForm, DisplayNameForm } from "@/components/account/account-forms";
import { requireUser } from "@/lib/auth/session";
import { signOutAction, signOutEverywhereAction } from "@/lib/auth/actions";
import { IconLogout } from "@/components/icons";

export const metadata: Metadata = { title: "Conta" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <div className="page">
      <PageHeader eyebrow="Você" title="Conta" description={user.email ?? undefined} />
      <div className="dash-grid">
        <section className="card stack" aria-labelledby="conta-perfil">
          <h2 id="conta-perfil" className="card-title">Perfil</h2>
          <DisplayNameForm initial={user.displayName ?? ""} />
        </section>
        <section className="card stack" aria-labelledby="conta-senha">
          <h2 id="conta-senha" className="card-title">Senha</h2>
          <ChangePasswordForm />
        </section>
        <section className="card stack" aria-labelledby="conta-sessoes">
          <h2 id="conta-sessoes" className="card-title">Sessões</h2>
          <p className="muted">Saia só deste aparelho ou encerre o acesso em todos os aparelhos conectados.</p>
          <div className="row">
            <form action={signOutAction}>
              <button type="submit" className="btn">
                <IconLogout width={18} height={18} />
                Sair deste aparelho
              </button>
            </form>
            <form action={signOutEverywhereAction}>
              <button type="submit" className="btn btn-danger">Sair de todos os aparelhos</button>
            </form>
          </div>
        </section>
        <section className="card stack" aria-labelledby="conta-dados">
          <h2 id="conta-dados" className="card-title">Seus dados</h2>
          <p className="muted">
            Na beta, a exclusão completa da conta é feita sob pedido ao responsável pelo projeto: registros
            financeiros confirmados têm regra de retenção ainda pendente de decisão e não são apagados
            silenciosamente.
          </p>
          <Link href="/privacidade">Como tratamos seus dados na beta</Link>
        </section>
      </div>
    </div>
  );
}
