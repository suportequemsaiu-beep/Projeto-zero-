"use client";

import { formatShortDate, type DateOnly } from "@/lib/dates";
import { IconClock } from "@/components/icons";
import type { PlannerCategory } from "@/features/planner/categories";
import { isOverdue, subtaskProgress } from "../logic";
import { PRIORITY_LABEL, type Task } from "../types";

const PRIORITY_CHIP: Record<Task["priority"], string> = {
  urgent: "chip chip-danger",
  high: "chip chip-warning",
  normal: "chip",
  low: "chip",
};

export function TaskItem({
  task,
  category,
  today,
  onToggle,
  onOpen,
}: {
  task: Task;
  category?: PlannerCategory;
  today: DateOnly;
  onToggle: (done: boolean) => void;
  onOpen: () => void;
}) {
  const done = task.status === "done";
  const overdue = isOverdue(task, today);
  const progress = subtaskProgress(task);
  return (
    <li className={`list-item ${done ? "is-done" : ""}`} data-testid="task-item">
      <input
        type="checkbox"
        checked={done}
        disabled={task.status === "archived"}
        onChange={(e) => onToggle(e.currentTarget.checked)}
        aria-label={done ? `Reabrir “${task.title}”` : `Concluir “${task.title}”`}
        style={{ width: 22, height: 22, accentColor: "var(--c-accent)", flexShrink: 0, cursor: "pointer" }}
      />
      <button
        type="button"
        onClick={onOpen}
        className="list-item-main"
        style={{ background: "none", border: 0, padding: 0, textAlign: "left", cursor: "pointer", color: "inherit" }}
      >
        <span className="list-item-title">{task.title}</span>
        <span className="list-item-meta">
          {task.priority !== "normal" ? <span className={PRIORITY_CHIP[task.priority]}>{PRIORITY_LABEL[task.priority]}</span> : null}
          {task.dueDate ? (
            <span className={overdue ? "chip chip-danger" : "chip"}>
              {overdue ? "Atrasada · " : ""}
              {formatShortDate(task.dueDate, today)}
              {task.dueTime ? (
                <>
                  {" "}
                  <IconClock width={12} height={12} style={{ display: "inline" }} /> {task.dueTime}
                </>
              ) : null}
            </span>
          ) : null}
          {task.status === "in_progress" ? <span className="chip chip-accent">Em andamento</span> : null}
          {category ? (
            <span className="row" style={{ ["--gap" as string]: "0.3rem" }}>
              <span className="dot" style={{ ["--dot" as string]: category.color }} aria-hidden="true" />
              {category.name}
            </span>
          ) : null}
          {progress.total ? (
            <span>
              {progress.done}/{progress.total} subtarefas
            </span>
          ) : null}
        </span>
      </button>
    </li>
  );
}
