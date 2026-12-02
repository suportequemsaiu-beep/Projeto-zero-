import "server-only";
/**
 * Repositório de hábitos — schema real:
 *  - public.habits                   (nome, categoria, status active/paused/archived, deleted_at)
 *  - public.habit_schedule_versions  (frequência versionada: effective_from/until)
 *  - public.habit_checkins           (registros imutáveis; desmarcar = anular com voided_at)
 *  - public.habit_pauses             (períodos de pausa)
 *
 * user_id vem sempre da sessão verificada no servidor; a RLS confere
 * auth.uid() = user_id e as FKs compostas (habit_id, user_id) impedem misturar
 * contas.
 */
import { randomUUID } from "node:crypto";
import { DataError, toDataError, unwrap, type Db } from "@/lib/data/server";
import { addDays, compareDates, type DateOnly } from "@/lib/dates";
import type { Habit, HabitFrequency, HabitSchedule, HabitTracking, HabitView } from "./types";

const DB_FREQ: Record<HabitFrequency, string> = {
  daily: "daily",
  weekly: "weekly_target",
  custom: "specific_weekdays",
  interval: "interval_days",
};
const APP_FREQ: Record<string, HabitFrequency> = {
  daily: "daily",
  weekly_target: "weekly",
  specific_weekdays: "custom",
  interval_days: "interval",
};

interface ScheduleRow {
  id: string;
  habit_id: string;
  frequency_type: string;
  interval_value: number;
  target_count: number | null;
  weekdays: number[] | null;
  quantity_target: number | string | null;
  quantity_unit: string | null;
  effective_from: string;
  effective_until: string | null;
}

function toSchedule(r: ScheduleRow): HabitSchedule {
  const frequency = APP_FREQ[r.frequency_type] ?? "daily";
  return {
    id: r.id,
    from: r.effective_from,
    until: r.effective_until,
    frequency,
    weekdays: r.weekdays ?? [],
    timesPerWeek: r.target_count,
    intervalDays: frequency === "interval" ? r.interval_value : null,
    target: r.quantity_target === null ? null : Number(r.quantity_target),
    unit: r.quantity_unit,
  };
}

const SCHEDULE_SELECT =
  "id, habit_id, frequency_type, interval_value, target_count, weekdays, quantity_target, quantity_unit, effective_from, effective_until";

/** Hábitos com os registros do período [from, to]. */
export async function listHabits(db: Db, userId: string, view: HabitView, from: DateOnly, to: DateOnly): Promise<Habit[]> {
  let q = db
    .from("habits")
    .select("id, title, description, category_id, status, created_at, updated_at")
    .eq("user_id", userId)
    .is("deleted_at", null);
  q = view === "arquivados" ? q.eq("status", "archived") : q.in("status", ["active", "paused"]);
  const rows = unwrap(await q.order("created_at").limit(200), "listar hábitos");
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);

  const [schedules, checkins] = await Promise.all([
    db.from("habit_schedule_versions").select(SCHEDULE_SELECT).eq("user_id", userId).in("habit_id", ids).order("effective_from").limit(5000),
    db
      .from("habit_checkins")
      .select("habit_id, performed_on, quantity, created_at")
      .eq("user_id", userId)
      .in("habit_id", ids)
      .is("voided_at", null)
      .gte("performed_on", from)
      .lte("performed_on", to)
      .order("created_at")
      .limit(20000),
  ]);
  const scheduleRows = unwrap(schedules, "listar programações de hábitos") as ScheduleRow[];
  const checkinRows = unwrap(checkins, "listar registros de hábitos");

  const schedulesByHabit = new Map<string, HabitSchedule[]>();
  for (const s of scheduleRows) {
    const list = schedulesByHabit.get(s.habit_id) ?? [];
    list.push(toSchedule(s));
    schedulesByHabit.set(s.habit_id, list);
  }
  const entriesByHabit = new Map<string, Record<DateOnly, number>>();
  for (const c of checkinRows) {
    const m = entriesByHabit.get(c.habit_id) ?? {};
    // Um registro ativo por dia (os anteriores são anulados ao regravar);
    // se houver mais de um, vale o mais recente.
    m[c.performed_on] = c.quantity === null ? 1 : Number(c.quantity);
    entriesByHabit.set(c.habit_id, m);
  }

  return rows.flatMap((r) => {
    const list = schedulesByHabit.get(r.id) ?? [];
    const current = list[list.length - 1];
    if (!current) return []; // hábito sem programação não é exibível
    const habit: Habit = {
      id: r.id,
      title: r.title,
      description: r.description,
      categoryId: r.category_id,
      frequency: current.frequency,
      weekdays: current.weekdays,
      timesPerWeek: current.timesPerWeek,
      intervalDays: current.intervalDays,
      tracking: current.target !== null ? "quantity" : "check",
      target: current.target,
      unit: current.unit,
      startsOn: list[0].from,
      schedules: list,
      pausedAt: r.status === "paused" ? r.updated_at : null,
      archivedAt: r.status === "archived" ? r.updated_at : null,
      createdAt: r.created_at,
      entries: entriesByHabit.get(r.id) ?? {},
    };
    return [habit];
  });
}

export interface HabitInput {
  title: string;
  description: string | null;
  categoryId: string | null;
  frequency: HabitFrequency;
  weekdays: number[];
  timesPerWeek: number | null;
  intervalDays: number | null;
  tracking: HabitTracking;
  target: number | null;
  unit: string | null;
}

/** Campos da versão de programação, respeitando a CHECK do banco por tipo. */
function scheduleFields(i: HabitInput) {
  const quantity = i.tracking === "quantity";
  return {
    frequency_type: DB_FREQ[i.frequency],
    interval_value: i.frequency === "interval" ? (i.intervalDays ?? 1) : 1,
    target_count: i.frequency === "weekly" ? i.timesPerWeek : null,
    weekdays: i.frequency === "custom" ? [...i.weekdays].sort((a, b) => a - b) : null,
    quantity_target: quantity ? i.target : null,
    quantity_unit: quantity ? i.unit : null,
  };
}

function sameSchedule(a: ReturnType<typeof scheduleFields>, b: ScheduleRow): boolean {
  return (
    a.frequency_type === b.frequency_type &&
    a.interval_value === b.interval_value &&
    (a.target_count ?? null) === (b.target_count ?? null) &&
    JSON.stringify(a.weekdays ?? null) === JSON.stringify(b.weekdays ?? null) &&
    (a.quantity_target === null ? null : Number(a.quantity_target)) ===
      (b.quantity_target === null ? null : Number(b.quantity_target)) &&
    (a.quantity_unit ?? null) === (b.quantity_unit ?? null)
  );
}

export async function createHabit(db: Db, userId: string, input: HabitInput, today: DateOnly, timezone: string): Promise<string> {
  const habit = unwrap(
    await db
      .from("habits")
      .insert({ user_id: userId, title: input.title, description: input.description, category_id: input.categoryId })
      .select("id")
      .single(),
    "criar hábito",
  );
  const res = await db
    .from("habit_schedule_versions")
    .insert({ ...scheduleFields(input), habit_id: habit.id, user_id: userId, effective_from: today, timezone });
  if (res.error) {
    // Sem programação o hábito não serve; desfaz para não deixar registro órfão.
    await db.from("habits").delete().eq("id", habit.id).eq("user_id", userId);
    throw toDataError(res.error, "criar programação do hábito");
  }
  return habit.id;
}

async function currentSchedule(db: Db, userId: string, habitId: string): Promise<ScheduleRow> {
  const rows = unwrap(
    await db
      .from("habit_schedule_versions")
      .select(SCHEDULE_SELECT)
      .eq("user_id", userId)
      .eq("habit_id", habitId)
      .order("effective_from", { ascending: false })
      .limit(1),
    "ler programação do hábito",
  ) as ScheduleRow[];
  if (!rows[0]) throw new DataError("Hábito não encontrado.");
  return rows[0];
}

/**
 * Atualiza nome/descrição/categoria. Se a frequência ou a meta mudou, cria uma
 * nova versão a partir de hoje (o histórico anterior continua valendo para os
 * dias passados); se a versão atual começou hoje, ela é ajustada.
 */
export async function updateHabit(
  db: Db,
  userId: string,
  id: string,
  input: HabitInput,
  today: DateOnly,
  timezone: string,
): Promise<void> {
  unwrap(
    await db
      .from("habits")
      .update({ title: input.title, description: input.description, category_id: input.categoryId })
      .eq("id", id)
      .eq("user_id", userId)
      .is("deleted_at", null)
      .select("id")
      .single(),
    "atualizar hábito",
  );
  const fields = scheduleFields(input);
  const current = await currentSchedule(db, userId, id);
  if (sameSchedule(fields, current)) return;
  if (compareDates(current.effective_from, today) >= 0) {
    unwrap(
      await db.from("habit_schedule_versions").update(fields).eq("id", current.id).eq("user_id", userId).select("id").single(),
      "ajustar programação do hábito",
    );
    return;
  }
  unwrap(
    await db
      .from("habit_schedule_versions")
      .update({ effective_until: addDays(today, -1) })
      .eq("id", current.id)
      .eq("user_id", userId)
      .select("id")
      .single(),
    "encerrar programação anterior",
  );
  unwrap(
    await db
      .from("habit_schedule_versions")
      .insert({ ...fields, habit_id: id, user_id: userId, effective_from: today, timezone })
      .select("id")
      .single(),
    "criar nova programação",
  );
}

/** Pausar/retomar (status + período em habit_pauses) e arquivar/restaurar. */
export async function setHabitStatus(
  db: Db,
  userId: string,
  id: string,
  change: "pause" | "resume" | "archive" | "restore",
  today: DateOnly,
): Promise<void> {
  const status = change === "pause" ? "paused" : change === "archive" ? "archived" : "active";
  unwrap(
    await db.from("habits").update({ status }).eq("id", id).eq("user_id", userId).is("deleted_at", null).select("id").single(),
    "atualizar hábito",
  );
  if (change === "pause") {
    unwrap(await db.from("habit_pauses").insert({ habit_id: id, user_id: userId, starts_on: today }), "registrar pausa");
  } else if (change === "resume") {
    const open = unwrap(
      await db.from("habit_pauses").select("id, starts_on").eq("user_id", userId).eq("habit_id", id).is("ends_on", null),
      "ler pausas",
    );
    for (const p of open) {
      const end = compareDates(p.starts_on, today) >= 0 ? p.starts_on : addDays(today, -1);
      unwrap(await db.from("habit_pauses").update({ ends_on: end }).eq("id", p.id).eq("user_id", userId), "encerrar pausa");
    }
  }
}

/** Exclusão: some das listas (deleted_at). Registros ficam preservados. */
export async function deleteHabit(db: Db, userId: string, id: string): Promise<void> {
  unwrap(
    await db
      .from("habits")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", userId)
      .is("deleted_at", null)
      .select("id")
      .single(),
    "excluir hábito",
  );
}

/**
 * Grava o valor do dia: anula os registros ativos daquele dia e, se o valor
 * for > 0, cria um novo registro ligado à programação vigente na data.
 */
export async function setHabitEntry(
  db: Db,
  userId: string,
  habitId: string,
  date: DateOnly,
  value: number,
  timezone: string,
): Promise<void> {
  const habit = unwrap(
    await db.from("habits").select("id, status").eq("id", habitId).eq("user_id", userId).is("deleted_at", null).maybeSingle(),
    "ler hábito",
  );
  if (!habit) throw new DataError("Hábito não encontrado.");
  if (habit.status === "archived") throw new DataError("Restaure o hábito para registrar.");

  const versions = unwrap(
    await db
      .from("habit_schedule_versions")
      .select("id, effective_from, effective_until, quantity_target, quantity_unit")
      .eq("user_id", userId)
      .eq("habit_id", habitId)
      .lte("effective_from", date)
      .order("effective_from", { ascending: false })
      .limit(1),
    "ler programação do hábito",
  );
  const version = versions[0];
  if (!version || (version.effective_until && compareDates(date, version.effective_until) > 0)) {
    throw new DataError("Esse dia é anterior ao início do hábito.");
  }

  unwrap(
    await db
      .from("habit_checkins")
      .update({ voided_at: new Date().toISOString(), void_reason: value > 0 ? "Registro substituído." : "Desmarcado." })
      .eq("user_id", userId)
      .eq("habit_id", habitId)
      .eq("performed_on", date)
      .is("voided_at", null),
    "atualizar registro",
  );
  if (value <= 0) return;

  const quantity = version.quantity_target !== null;
  unwrap(
    await db.from("habit_checkins").insert({
      habit_id: habitId,
      user_id: userId,
      schedule_version_id: version.id,
      performed_on: date,
      timezone,
      quantity: quantity ? value : null,
      quantity_unit: quantity ? version.quantity_unit : null,
      client_operation_id: randomUUID(),
    }),
    "registrar hábito",
  );
}
