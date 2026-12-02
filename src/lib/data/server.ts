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
 * Traduz erros do PostgREST/Postgres para mensagens seguras. O usuário vê uma
 * mensagem genérica + o código (ref.), que ajuda a diagnosticar sem revelar
 * detalhes internos. O log do servidor recebe o código, a restrição violada
 * (quando houver) e, para regras de gatilho (P0001), o texto da regra, que é
 * escrito pelo desenvolvedor, não um dado do usuário.
 */
export function toDataError(error: { code?: string; message?: string } | null, context: string): DataError {
  const code = error?.code;
  console.error(`[dados] ${context}: ${code ?? "sem código"}${logDetail(code, error?.message)}`);
  const ref = code ? ` (ref. ${code})` : "";
  switch (code) {
    case "23505":
      return new DataError("Já existe um registro com esses dados.", code);
    case "23503":
      return new DataError(`Este registro está ligado a outro que não existe mais ou não pode ser removido.${ref}`, code);
    case "23502":
    case "23514":
    case "22P02":
    case "22001":
    case "22003":
    case "22007":
    case "22008":
    case "22023":
      return new DataError(`Algum valor não é válido. Revise os campos.${ref}`, code);
    case "P0001":
      // Regra de consistência de um gatilho do banco (ex.: validações do schema private).
      return new DataError(`O banco recusou esta alteração por uma regra de consistência. Revise os dados ou recarregue a página.${ref}`, code);
    case "40001":
      return new DataError("Os dados mudaram em outro aparelho. Recarregue a página e tente de novo.", code);
    case "42501":
    case "PGRST301":
      return new DataError("Você não tem permissão para essa ação.", code);
    case "PGRST116":
      return new DataError("Registro não encontrado.", code);
    default:
      return new DataError(`Não foi possível salvar agora. Tente novamente.${ref}`, code);
  }
}

/** Detalhe para o log do servidor: nome da restrição ou texto da regra P0001 (curto, numa linha). */
export function logDetail(code: string | undefined, message: string | undefined): string {
  if (!message) return "";
  const constraint = /constraint "([^"]{1,80})"/.exec(message)?.[1];
  if (constraint) return ` [restrição ${constraint}]`;
  if (code === "P0001") return ` [regra: ${message.replace(/\s+/g, " ").slice(0, 200)}]`;
  return "";
}

/** Lança DataError se a resposta do Supabase tiver erro; senão devolve os dados. */
export function unwrap<T>(res: { data: T; error: { code?: string; message?: string } | null }, context: string): NonNullable<T> {
  if (res.error) throw toDataError(res.error, context);
  return res.data as NonNullable<T>;
}
