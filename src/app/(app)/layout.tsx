import { BottomNav, Sidebar } from "@/components/shell/app-nav";
import { ToastProvider } from "@/components/ui/toast";
import { requireUser } from "@/lib/auth/session";
import { signOutAction } from "@/lib/auth/actions";
import { IconLogout } from "@/components/icons";
import { RefreshOnFocus } from "@/components/data/refresh-on-focus";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <ToastProvider>
      <div className="app">
        <Sidebar
          footer={
            <form action={signOutAction} className="sidebar-nav">
              <span className="sidebar-group muted" style={{ fontSize: "0.82rem", overflowWrap: "anywhere" }}>
                {user.email}
              </span>
              <button type="submit" className="btn btn-ghost btn-sm" style={{ justifyContent: "flex-start" }}>
                <IconLogout width={18} height={18} />
                <span>Sair</span>
              </button>
            </form>
          }
        />
        <main className="app-main" id="conteudo">
          {children}
        </main>
        <BottomNav />
        <RefreshOnFocus />
      </div>
    </ToastProvider>
  );
}
