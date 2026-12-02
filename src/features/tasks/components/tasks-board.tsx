"use client";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { useSerialQueue } from "@/components/data/use-serial-queue";
import { IconPlus, IconRestore, IconSearch, IconTasks, IconTrash } from "@/components/icons";
import type { DateOnly } from "@/lib/dates";
import type { PlannerCategory } from "@/features/planner/categories";
import { purgeTaskAction, setTaskStatusAction, setTaskTrashedAction } from "../actions";
import { groupOpenTasks, sortTasks } from "../logic";
import { PRIORITY_LABEL, TASK_PRIORITIES, type Task, type TaskFilters, type TaskStatus } from "../types";
import { TaskForm } from "./task-form";
import { TaskItem } from "./task-item";
import { SubtaskManager } from "./subtask-manager";

const VIEWS: { id: TaskFilters["view"]; label: string }[] = [
  { id: "abertas", label: "Abertas" },
  { id: "concluidas", label: "Concluídas" },
  { id: "lixeira", label: "Lixeira" },
];

export function TasksBoard({
  tasks,
  categories,
  filters,
  today,
}: {
  tasks: Task[];
  categories: PlannerCategory[];
  filters: TaskFilters;
  today: DateOnly;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const toast = useToast();
  const enqueue = useSerialQueue();
  const [, start] = useTransition();
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [optimistic, applyStatus] = useOptimistic(tasks, (list, change: { id: string; status: TaskStatus }) =>
    list.map((t) => (t.id === change.id ? { ...t, status: change.status } : t)),
  );
  const editing = optimistic.find((t) => t.id === editingId) ?? null;
  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  function changeStatus(task: Task, status: TaskStatus) {
    const previous = task.status;
    start(async () => {
      applyStatus({ id: task.id, status });
      const r = await enqueue(() => setTaskStatusAction(task.id, status));
      if (!r.ok) toast.show(r.message ?? "Não foi possível salvar.", { tone: "error" });
      else
        toast.show(r.message ?? "Salvo.", {
          action: { label: "Desfazer", onClick: () => start(async () => void (await enqueue(() => setTaskStatusAction(task.id, previous)))) },
        });
    });
  }

  function trash(task: Task, trashed: boolean) {
    start(async () => {
      const r = await enqueue(() => setTaskTrashedAction(task.id, trashed));
      if (!r.ok) return void toast.show(r.message ?? "Erro", { tone: "error" });
      setEditingId(null);
      toast.show(r.message ?? "Salvo.", trashed ? { action: { label: "Desfazer", onClick: () => trash(task, false) } } : undefined);
    });
  }

  function purge(task: Task) {
    if (!window.confirm(`Excluir “${task.title}” definitivamente? Essa ação não pode ser desfeita.`)) return;
    start(async () => {
      const r = await purgeTaskAction(task.id);
      toast.show(r.ok ? (r.message ?? "Excluída.") : (r.message ?? "Erro"), { tone: r.ok ? "default" : "error" });
      if (r.ok) setEditingId(null);
    });
  }

  // Após mudar o estado, a tarefa some da visão atual (ex.: concluída sai de "Abertas").
  const visible = optimistic.filter((t) =>
    filters.view === "lixeira" ? true : filters.view === "abertas" ? t.status !== "completed" : t.status === "completed",
  );
  const groups =
    filters.view === "abertas" ? groupOpenTasks(visible, today) : [{ key: "todas", label: "", tasks: sortTasks(visible) }];
  const hasFilters = Boolean(filters.q || filters.priority || filters.categoryId);

  return (
    <>
      <div className="row-between">
        <div className="segmented" role="group" aria-label="Visão">
          {VIEWS.map((v) => (
            <button key={v.id} type="button" aria-pressed={filters.view === v.id} onClick={() => setParam("visao", v.id === "abertas" ? null : v.id)}>
              {v.label}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
          <IconPlus width={18} height={18} /> Nova tarefa
        </button>
      </div>

      <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))" }}>
        <div className="search">
          <IconSearch />
          <input
            className="input"
            type="search"
            aria-label="Buscar tarefas"
            placeholder="Buscar por título ou descrição"
            defaultValue={filters.q ?? ""}
            onKeyDown={(e) => {
              if (e.key === "Enter") setParam("q", e.currentTarget.value.trim() || null);
            }}
            onBlur={(e) => {
              if ((e.currentTarget.value.trim() || undefined) !== filters.q) setParam("q", e.currentTarget.value.trim() || null);
            }}
          />
        </div>
        <select className="select" aria-label="Filtrar por prioridade" value={filters.priority ?? ""} onChange={(e) => setParam("prioridade", e.target.value || null)}>
          <option value="">Todas as prioridades</option>
          {TASK_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABEL[p]}
            </option>
          ))}
        </select>
        <select className="select" aria-label="Filtrar por categoria" value={filters.categoryId ?? ""} onChange={(e) => setParam("categoria", e.target.value || null)}>
          <option value="">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<IconTasks />}
            title={hasFilters ? "Nada encontrado com esses filtros" : filters.view === "abertas" ? "Nenhuma tarefa pendente" : filters.view === "concluidas" ? "Nenhuma tarefa concluída ainda" : "A lixeira está vazia"}
            action={
              hasFilters ? (
                <button type="button" className="btn" onClick={() => router.replace(`${pathname}${filters.view !== "abertas" ? `?visao=${filters.view}` : ""}`)}>
                  Limpar filtros
                </button>
              ) : filters.view === "abertas" ? (
                <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
                  Criar primeira tarefa
                </button>
              ) : null
            }
          >
            {!hasFilters && filters.view === "abertas" ? "Anote o que precisa fazer. Prazo e prioridade são opcionais." : null}
          </EmptyState>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.key} className="card card-compact" aria-label={g.label || "Tarefas"}>
            {g.label ? (
              <div className="row-between" style={{ marginBottom: "0.25rem" }}>
                <h2 className="eyebrow" style={g.key === "atrasadas" ? { color: "var(--c-danger)" } : undefined}>
                  {g.label}
                </h2>
                <span className="muted" style={{ fontSize: "0.82rem" }}>
                  {g.tasks.length}
                </span>
              </div>
            ) : null}
            <ul className="list">
              {g.tasks.map((t) => (
                <TaskItem
                  key={t.id}
                  task={t}
                  today={today}
                  category={t.categoryId ? catById.get(t.categoryId) : undefined}
                  onToggle={(done) => changeStatus(t, done ? "completed" : "todo")}
                  onOpen={() => setEditingId(t.id)}
                />
              ))}
            </ul>
          </section>
        ))
      )}

      <Sheet open={creating} onClose={() => setCreating(false)} title="Nova tarefa">
        <TaskForm categories={categories} onDone={() => setCreating(false)} />
      </Sheet>

      <Sheet open={Boolean(editing)} onClose={() => setEditingId(null)} title="Editar tarefa">
        {editing ? (
          editing.deletedAt ? (
            <div className="stack">
              <p className="muted">Esta tarefa está na lixeira. Restaure-a para editar.</p>
              <div className="row">
                <button type="button" className="btn" onClick={() => trash(editing, false)}>
                  <IconRestore width={18} height={18} /> Restaurar
                </button>
                <button type="button" className="btn btn-danger" onClick={() => purge(editing)}>
                  <IconTrash width={18} height={18} /> Excluir definitivamente
                </button>
              </div>
            </div>
          ) : (
            <div className="stack" style={{ ["--gap" as string]: "1.5rem" }}>
              <TaskForm key={editing.id} task={editing} categories={categories} onDone={() => setEditingId(null)} />
              <SubtaskManager taskId={editing.id} subtasks={editing.subtasks} />
              <div className="row" style={{ borderTop: "1px solid var(--c-line)", paddingTop: "1rem" }}>
                <button type="button" className="btn btn-danger" onClick={() => trash(editing, true)}>
                  <IconTrash width={18} height={18} /> Mover para a lixeira
                </button>
              </div>
            </div>
          )
        ) : null}
      </Sheet>
    </>
  );
}
