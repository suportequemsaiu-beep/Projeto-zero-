import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicSupabaseEnv } from "@/lib/env";
import { isPublicPath } from "@/lib/routes";

/**
 * Renova a sessão do Supabase a cada navegação e protege as rotas do app.
 * Segue o padrão SSR documentado pelo Supabase: o objeto de resposta é
 * recriado dentro de setAll para propagar os cookies atualizados.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const env = getPublicSupabaseEnv();
  const { pathname } = request.nextUrl;

  if (!env) {
    // Sem configuração não há como autenticar: só as páginas públicas abrem.
    if (isPublicPath(pathname)) return response;
    const url = request.nextUrl.clone();
    url.pathname = "/configuracao-pendente";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([key, value]) =>
          response.headers.set(key, value),
        );
      },
    },
  });

  // Não inserir código entre createServerClient e getClaims: getClaims valida
  // o JWT (assinatura/expiração) e dispara a renovação quando necessário.
  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims?.sub);

  if (!isAuthenticated && !isPublicPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/entrar";
    url.search = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  if (isAuthenticated && (pathname === "/entrar" || pathname === "/cadastro")) {
    const url = request.nextUrl.clone();
    url.pathname = "/inicio";
    url.search = "";
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  // Páginas autenticadas nunca devem ser guardadas em caches compartilhados.
  if (isAuthenticated) {
    response.headers.set("Cache-Control", "private, no-store");
  }

  return response;
}
