import "server-only";
import type { Db } from "@/lib/data/server";
import { unwrap } from "@/lib/data/server";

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

export async function getUserTimezone(db: Db, userId: string): Promise<string> {
  const res = await db.from("user_preferences").select("timezone").eq("user_id", userId).maybeSingle();
  return res.data?.timezone ?? "America/Sao_Paulo";
}
