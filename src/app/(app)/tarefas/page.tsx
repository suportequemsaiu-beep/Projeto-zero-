import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { dataContext } from "@/lib/data/server";
import { todayIn } from "@/lib/dates";
import { getUserTimezone, listPlannerCategories } from "@/features/planner/categories";
import { listTasks } from "@/features/tasks/repo";
import { TasksBoard } from "@/features/tasks/components/tasks-board";
import { TASK_PRIORITIES, type TaskFilters, type TaskPriority } from "@/features/tasks/types";

export const metadata: Metadata = { title: "Tarefas" };

type SP = Promise<Record<string, string | string[] | undefined>>;

function parseFilters(sp: Record<string, string | string[] | undefined>): TaskFilters {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const view = one("visao");
  const priority = one("prioridade");
  const categoria = one("categoria");
  return {
    view: view === "concluidas" || view === "lixeira" ? view : "abertas",
    q: one("q")?.slice(0, 80) || undefined,
    priority: TASK_PRIORITIES.includes(priority as TaskPriority) ? (priority as TaskPriority) : undefined,
    categoryId: categoria && /^[0-9a-f-]{36}$/i.test(categoria) ? categoria : undefined,
  };
}

export default async function TasksPage({ searchParams }: { searchParams: SP }) {
  const filters = parseFilters(await searchParams);
  const { db, user } = await dataContext();
  const [tasks, categories, tz] = await Promise.all([listTasks(db, user.id, filters), listPlannerCategories(db, user.id, "task"), getUserTimezone(db, user.id)]);
  return (
    <div className="page">
      <PageHeader eyebrow="Organização" title="Tarefas" description="O que precisa ser feito — com ou sem prazo." />
      <TasksBoard tasks={tasks} categories={categories} filters={filters} today={todayIn(tz)} />
    </div>
  );
}
