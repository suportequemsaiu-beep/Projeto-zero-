import "server-only";
import type { Db } from "@/lib/data/server";
import { unwrap } from "@/lib/data/server";
import { DEFAULT_WEEK_START, toWeekStart, type WeekStart } from "@/lib/dates";

/** Escopos de public.planner_categories (CHECK do banco real). */
export type PlannerScope = "calendar" | "task" | "habit" | "goal";

export interface PlannerCategory {
  id: string;
  name: string;
  color: string;
}

/** Cor neutra para categorias sem cor definida (a coluna color é opcional). */
const FALLBACK_COLOR = "#8a6a2b";

/**
 * Categorias ativas do escopo. O banco valida, por gatilho, que a categoria
 * usada num registro é do mesmo escopo (assert_planner_category_scope).
 */
export async function listPlannerCategories(db: Db, userId: string, scope: PlannerScope): Promise<PlannerCategory[]> {
  const rows = unwrap(
    await db
      .from("planner_categories")
      .select("id, name, color")
      .eq("user_id", userId)
      .eq("scope", scope)
      .is("archived_at", null)
      .order("name"),
    "listar categorias",
  );
  return rows.map((r) => ({ id: r.id, name: r.name, color: r.color ?? FALLBACK_COLOR }));
}

const DEFAULT_TZ = "America/Sao_Paulo";

export async function getUserTimezone(db: Db, userId: string): Promise<string> {
  return (await getCalendarPrefs(db, userId)).timezone;
}

/**
 * Preferências de calendário (public.user_preferences): fuso e primeiro dia
 * da semana (0 = domingo … 6 = sábado; padrão do banco = 1, segunda).
 * Sem linha de preferências, usa os mesmos padrões do banco.
 */
export async function getCalendarPrefs(db: Db, userId: string): Promise<{ timezone: string; weekStartsOn: WeekStart }> {
  const res = await db.from("user_preferences").select("timezone, week_starts_on").eq("user_id", userId).maybeSingle();
  return {
    timezone: res.data?.timezone ?? DEFAULT_TZ,
    weekStartsOn: res.data ? toWeekStart(res.data.week_starts_on) : DEFAULT_WEEK_START,
  };
}

/** Atualiza o primeiro dia da semana do próprio usuário (RLS: user_preferences_update_own). */
export async function setWeekStartsOn(db: Db, userId: string, weekStartsOn: WeekStart): Promise<void> {
  unwrap(
    await db.from("user_preferences").update({ week_starts_on: weekStartsOn }).eq("user_id", userId).select("user_id").single(),
    "salvar preferência de calendário",
  );
}
