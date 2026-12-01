import { diffDays, type DateOnly } from "@/lib/dates";
import type { Goal } from "./types";

/** Progresso 0–100. Por etapas: % concluídas (sem etapas = 0). Concluída = 100. */
export function goalProgress(g: Pick<Goal, "progressMode" | "manualProgress" | "steps" | "status">): number {
  if (g.status === "completed") return 100;
  if (g.progressMode === "manual") return Math.max(0, Math.min(100, Math.round(g.manualProgress)));
  if (!g.steps.length) return 0;
  return Math.round((g.steps.filter((s) => s.done).length / g.steps.length) * 100);
}

/** Texto do prazo: "vence hoje", "faltam 5 dias", "atrasada há 2 dias". */
export function deadlineText(dueDate: DateOnly | null, today: DateOnly): { text: string; late: boolean } | null {
  if (!dueDate) return null;
  const d = diffDays(dueDate, today);
  if (d === 0) return { text: "vence hoje", late: false };
  if (d > 0) return { text: d === 1 ? "falta 1 dia" : `faltam ${d} dias`, late: false };
  return { text: d === -1 ? "atrasada há 1 dia" : `atrasada há ${-d} dias`, late: true };
}
