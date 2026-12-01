import "server-only";
import type { Db } from "@/lib/data/server";
import { unwrap } from "@/lib/data/server";

export interface PlannerCategory {
  id: string;
  name: string;
  color: string;
}

export async function listPlannerCategories(db: Db): Promise<PlannerCategory[]> {
  return unwrap(
    await db.from("planner_categories").select("id, name, color").order("name"),
    "listar categorias",
  ) as PlannerCategory[];
}

export async function getUserTimezone(db: Db): Promise<string> {
  const res = await db.from("user_preferences").select("timezone").maybeSingle();
  return (res.data as { timezone?: string } | null)?.timezone ?? "America/Sao_Paulo";
}
