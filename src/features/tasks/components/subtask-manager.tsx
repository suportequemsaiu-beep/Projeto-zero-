"use client";

import { ChecklistManager } from "@/components/ui/checklist-manager";
import { addSubtaskAction, deleteSubtaskAction, setSubtaskDoneAction } from "../actions";
import type { Subtask } from "../types";

export function SubtaskManager({ taskId, subtasks }: { taskId: string; subtasks: Subtask[] }) {
  return (
    <ChecklistManager
      items={subtasks}
      title="Subtarefas"
      noun="subtarefa"
      onAdd={(title) => addSubtaskAction(taskId, title)}
      onToggle={setSubtaskDoneAction}
      onDelete={deleteSubtaskAction}
    />
  );
}
