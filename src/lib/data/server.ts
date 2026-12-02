import "server-only";
import { createClient } from "@/lib/supabase/server";
import { requireUser, getSessionUser, type SessionUser } from "@/lib/auth/session";

export type Db = Awaited<ReturnType<typeof createClient>>;

/**
 * Contexto de dados para páginas: cliente Supabase com o JWT do usuário
 * (RLS ativa) + usuário verificado no servidor. Redireciona se não logado.
 */
export async function dataContext(): Promise<{ db: Db; user: SessionUser }> {
  const user = await requireUser();
  const db = await createClient();
  return { db, user };
}

/** Para Server Actions: não redireciona, devolve null se a sessão expirou. */
export async function actionContext(): Promise<{ db: Db; user: SessionUser } | null> {
  const user = await getSessionUser();
  if (!user) return null;
  return { db: await createClient(), user };
}

export class DataError extends Error {
  constructor(
    public readonly userMessage: string,
    public readonly code?: string,
  ) {
    super(userMessage);
  }
}

/**
 * Traduz erros do PostgREST/Postgres para mensagens seguras. Detalhes vão só
 * para o log do servidor (sem dados do usuário).
 */
export function toDataError(error: { code?: string; message?: string } | null, context: string): DataError {
  const code = error?.code;
  console.error(`[dados] ${context}: ${code ?? "sem código"}`);
  switch (code) {
    case "23505":
      return new DataError("Já existe um registro com esses dados.", code);
    case "23503":
      return new DataError("Este registro está ligado a outro que não existe mais ou não pode ser removido.", code);
    case "23514":
    case "22P02":
    case "22001":
    case "22003":
    case "22007":
    case "22008":
      return new DataError("Algum valor não é válido. Revise os campos.", code);
    case "42501":
    case "PGRST301":
      return new DataError("Você não tem permissão para essa ação.", code);
    case "PGRST116":
      return new DataError("Registro não encontrado.", code);
    default:
      return new DataError("Não foi possível salvar agora. Tente novamente.", code);
  }
}

/** Lança DataError se a resposta do Supabase tiver erro; senão devolve os dados. */
export function unwrap<T>(res: { data: T; error: { code?: string; message?: string } | null }, context: string): NonNullable<T> {
  if (res.error) throw toDataError(res.error, context);
  return res.data as NonNullable<T>;
}
