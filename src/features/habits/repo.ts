import "server-only";
/**
 * Repositório de hábitos. ATENÇÃO: schema PROVISÓRIO local — revisar quando o
 * schema real do Supabase de desenvolvimento estiver acessível.
 */
import { unwrap, type Db } from "@/lib/data/server";
import type { DateOnly } from "@/lib/dates";
import type { Habit, HabitFrequency, HabitTracking, HabitView } from "./types";

interface HabitRow {
  id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  frequency: HabitFrequency;
  weekdays: number[];
  times_per_week: number | null;
  tracking: HabitTracking;
  target: string | number | null;
  unit: string | null;
  paused_at: string | null;
  archived_at: string | null;
  created_at: string;
}

const SELECT =
  "id, title, description, category_id, frequency, weekdays, times_per_week, tracking, target, unit, paused_at, archived_at, created_at";

function toHabit(r: HabitRow, entries: Record<DateOnly, number>): Habit {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    categoryId: r.category_id,
    frequency: r.frequency,
    weekdays: r.weekdays ?? [],
    timesPerWeek: r.times_per_week,
    tracking: r.tracking,
    target: r.target === null ? null : Number(r.target),
    unit: r.unit,
    pausedAt: r.paused_at,
    archivedAt: r.archived_at,
    createdAt: r.created_at,
    entries,
  };
}

/** Hábitos com os registros do período [from, to]. */
export async function listHabits(db: Db, userId: string, view: HabitView, from: DateOnly, to: DateOnly): Promise<Habit[]> {
  let q = db.from("habits").select(SELECT).eq("user_id", userId);
  q = view === "arquivados" ? q.not("archived_at", "is", null) : q.is("archived_at", null);
  const rows = unwrap(await q.order("created_at").limit(200), "listar hábitos") as HabitRow[];
  if (!rows.length) return [];
  const entries = unwrap(
    await db
      .from("habit_entries")
      .select("habit_id, entry_date, value")
      .eq("user_id", userId)
      .in(
        "habit_id",
        rows.map((r) => r.id),
      )
      .gte("entry_date", from)
      .lte("entry_date", to)
      .limit(20000),
    "listar registros de hábitos",
  ) as { habit_id: string; entry_date: string; value: string | number }[];
  const byHabit = new Map<string, Record<DateOnly, number>>();
  for (const e of entries) {
    const m = byHabit.get(e.habit_id) ?? {};
    m[e.entry_date] = Number(e.value);
    byHabit.set(e.habit_id, m);
  }
  return rows.map((r) => toHabit(r, byHabit.get(r.id) ?? {}));
}

export interface HabitInput {
  title: string;
  description: string | null;
  categoryId: string | null;
  frequency: HabitFrequency;
  weekdays: number[];
  timesPerWeek: number | null;
  tracking: HabitTracking;
  target: number | null;
  unit: string | null;
}

function toRow(i: HabitInput) {
  return {
    title: i.title,
    description: i.description,
    category_id: i.categoryId,
    frequency: i.frequency,
    weekdays: i.frequency === "custom" ? i.weekdays : [],
    times_per_week: i.frequency === "weekly" ? i.timesPerWeek : null,
    tracking: i.tracking,
    target: i.tracking === "quantity" ? i.target : null,
    unit: i.tracking === "quantity" ? i.unit : null,
  };
}

export async function createHabit(db: Db, input: HabitInput): Promise<void> {
  unwrap(await db.from("habits").insert(toRow(input)).select("id").single(), "criar hábito");
}

export async function updateHabit(db: Db, userId: string, id: string, input: HabitInput): Promise<void> {
  unwrap(await db.from("habits").update(toRow(input)).eq("id", id).eq("user_id", userId).select("id").single(), "atualizar hábito");
}

export async function setHabitFlag(db: Db, userId: string, id: string, flag: "paused_at" | "archived_at", on: boolean) {
  unwrap(
    await db
      .from("habits")
      .update({ [flag]: on ? new Date().toISOString() : null })
      .eq("id", id)
      .eq("user_id", userId)
      .select("id")
      .single(),
    "atualizar hábito",
  );
}

export async function deleteHabit(db: Db, userId: string, id: string): Promise<void> {
  unwrap(await db.from("habits").delete().eq("id", id).eq("user_id", userId).select("id").single(), "excluir hábito");
}

/** Grava o valor do dia; 0 remove o registro. */
export async function setHabitEntry(db: Db, userId: string, habitId: string, date: DateOnly, value: number): Promise<void> {
  if (value <= 0) {
    unwrap(
      await db.from("habit_entries").delete().eq("user_id", userId).eq("habit_id", habitId).eq("entry_date", date),
      "remover registro",
    );
    return;
  }
  unwrap(
    await db
      .from("habit_entries")
      .upsert({ habit_id: habitId, entry_date: date, value }, { onConflict: "habit_id,entry_date" })
      .select("id")
      .single(),
    "registrar hábito",
  );
}
