import "server-only";
import type { Db } from "@/lib/data/server";
import { logDetail } from "@/lib/data/server";
import type { Database } from "@/lib/supabase/database.types";

type PublicTable = keyof Database["public"]["Tables"];

/**
 * Tabelas com dados pessoais da conta (todas têm `user_id`). A leitura usa o
 * cliente com o JWT do usuário: a RLS do banco decide o que ele pode ver, e o
 * filtro explícito por `user_id` (vindo da sessão verificada no servidor) é
 * uma segunda barreira. Nada aqui usa service_role.
 *
 * Fica de fora o catálogo público (produtos, temas) e eventos de pagamento
 * sem `user_id`.
 */
export const EXPORT_TABLES = [
  "user_preferences",
  "dashboard_widget_preferences",
  "planner_categories",
  "tasks",
  "task_subtasks",
  "task_recurrence_rules",
  "task_reminders",
  "task_event_links",
  "habits",
  "habit_schedule_versions",
  "habit_checkins",
  "habit_pauses",
  "habit_reminders",
  "goals",
  "goal_milestones",
  "goal_progress_entries",
  "goal_reminders",
  "goal_task_links",
  "goal_habit_links",
  "goal_financial_sources",
  "notes",
  "note_revisions",
  "note_folders",
  "note_tags",
  "note_tag_links",
  "note_task_links",
  "note_event_links",
  "note_goal_links",
  "note_reminders",
  "calendar_events",
  "event_recurrence_rules",
  "event_exceptions",
  "event_reminders",
  "financial_accounts",
  "financial_categories",
  "financial_transactions",
  "financial_entries",
  "financial_recurring_rules",
  "financial_recurring_occurrences",
  "financial_goal_transaction_links",
  "credit_cards",
  "credit_card_invoices",
  "credit_card_installments",
  "credit_card_invoice_payments",
  "budgets",
  "budget_alert_thresholds",
  "budget_alert_events",
  "notification_preferences",
  "notifications",
  "notification_jobs",
  "notification_deliveries",
  "notification_delivery_attempts",
  "push_subscriptions",
  "user_devices",
  "entitlements",
  "subscriptions",
  "purchases",
  "payment_attempts",
  "sync_change_log",
  "sync_cursors",
  "sync_mutation_receipts",
] as const satisfies readonly PublicTable[];

const PAGE = 1000;
/** Limite de segurança por tabela (evita resposta gigante). */
const MAX_ROWS_PER_TABLE = 50_000;

export type TableExport = { linhas: unknown[] } | { indisponivel: string };

export interface UserDataExport {
  formato: "projeto-zero/exportacao";
  versao: 1;
  geradoEm: string;
  conta: { id: string; email: string | null; nome: string | null };
  perfil: unknown;
  tabelas: Record<string, TableExport>;
  observacoes: string[];
}

type LooseQuery = {
  select(cols: string): LooseQuery;
  eq(col: string, v: string): LooseQuery;
  order(col: string, o: { ascending: boolean }): LooseQuery;
  range(a: number, b: number): PromiseLike<{ data: unknown[] | null; error: { code?: string; message?: string } | null }>;
  maybeSingle(): PromiseLike<{ data: unknown; error: { code?: string; message?: string } | null }>;
};
type LooseDb = { from(t: string): LooseQuery };

/** Colunas para ordenação estável na paginação (tabelas sem `id`). */
const ORDER_BY: Partial<Record<PublicTable, string>> = {
  user_preferences: "user_id",
  sync_change_log: "change_id",
  note_event_links: "created_at",
  note_goal_links: "created_at",
  note_tag_links: "created_at",
  note_task_links: "created_at",
};

async function exportTable(db: LooseDb, table: PublicTable, userId: string): Promise<TableExport> {
  const rows: unknown[] = [];
  const order = ORDER_BY[table] ?? "id";
  for (let from = 0; from < MAX_ROWS_PER_TABLE; from += PAGE) {
    const { data, error } = await db.from(table).select("*").eq("user_id", userId).order(order, { ascending: true }).range(from, from + PAGE - 1);
    if (error) {
      console.error(`[exportar] ${table}: ${logDetail(error.code, error.message)}`);
      // Sem permissão de leitura para o usuário (tabelas de uso interno).
      return { indisponivel: error.code === "42501" ? "sem permissão de leitura para a conta" : "não foi possível ler agora" };
    }
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) return { linhas: rows };
  }
  return { linhas: rows };
}

export async function exportUserData(db: Db, user: { id: string; email: string | null; displayName: string | null }): Promise<UserDataExport> {
  const loose = db as unknown as LooseDb;
  const tabelas: Record<string, TableExport> = {};
  // Sequencial em pequenos lotes: poucas requisições simultâneas ao banco.
  for (let i = 0; i < EXPORT_TABLES.length; i += 6) {
    const batch = EXPORT_TABLES.slice(i, i + 6);
    const results = await Promise.all(batch.map((t) => exportTable(loose, t, user.id)));
    batch.forEach((t, j) => (tabelas[t] = results[j]));
  }
  const perfil = await loose.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const truncadas = Object.entries(tabelas)
    .filter(([, v]) => "linhas" in v && v.linhas.length >= MAX_ROWS_PER_TABLE)
    .map(([k]) => k);
  return {
    formato: "projeto-zero/exportacao",
    versao: 1,
    geradoEm: new Date().toISOString(),
    conta: { id: user.id, email: user.email, nome: user.displayName },
    perfil: perfil.error ? null : perfil.data,
    tabelas,
    observacoes: [
      "Contém apenas os dados desta conta, lidos com as permissões dela (RLS).",
      "Itens na lixeira aparecem com deleted_at preenchido.",
      ...(truncadas.length ? [`Tabelas com mais de ${MAX_ROWS_PER_TABLE} linhas foram truncadas: ${truncadas.join(", ")}. Peça a exportação completa ao responsável.`] : []),
    ],
  };
}
