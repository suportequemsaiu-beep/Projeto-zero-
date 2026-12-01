import { addDays, compareDates, type DateOnly } from "@/lib/dates";
import type { Task, TaskPriority } from "./types";

const PRIORITY_RANK: Record<TaskPriority, number> = { urgent: 0, high: 1, normal: 2, low: 3 };

export function isOverdue(t: Pick<Task, "dueDate" | "status">, today: DateOnly): boolean {
  return Boolean(t.dueDate && compareDates(t.dueDate, today) < 0 && (t.status === "pending" || t.status === "in_progress"));
}

/** Ordena por prazo (sem prazo por último), depois prioridade, depois hora. */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.dueDate !== b.dueDate) {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return compareDates(a.dueDate, b.dueDate);
    }
    const p = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    if (p) return p;
    return (a.dueTime ?? "99:99").localeCompare(b.dueTime ?? "99:99");
  });
}

export interface TaskGroup {
  key: "atrasadas" | "hoje" | "semana" | "depois" | "sem-data";
  label: string;
  tasks: Task[];
}

/** Agrupa tarefas abertas por proximidade do prazo. */
export function groupOpenTasks(tasks: Task[], today: DateOnly): TaskGroup[] {
  const weekEnd = addDays(today, 7);
  const groups: TaskGroup[] = [
    { key: "atrasadas", label: "Atrasadas", tasks: [] },
    { key: "hoje", label: "Hoje", tasks: [] },
    { key: "semana", label: "Próximos 7 dias", tasks: [] },
    { key: "depois", label: "Mais adiante", tasks: [] },
    { key: "sem-data", label: "Sem prazo", tasks: [] },
  ];
  for (const t of sortTasks(tasks)) {
    if (!t.dueDate) groups[4].tasks.push(t);
    else if (compareDates(t.dueDate, today) < 0) groups[0].tasks.push(t);
    else if (t.dueDate === today) groups[1].tasks.push(t);
    else if (compareDates(t.dueDate, weekEnd) <= 0) groups[2].tasks.push(t);
    else groups[3].tasks.push(t);
  }
  return groups.filter((g) => g.tasks.length > 0);
}

export function subtaskProgress(t: Pick<Task, "subtasks">): { done: number; total: number } {
  return { done: t.subtasks.filter((s) => s.done).length, total: t.subtasks.length };
}
