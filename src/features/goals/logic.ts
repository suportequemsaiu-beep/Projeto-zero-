import { diffDays, type DateOnly } from "@/lib/dates";
import type { Goal } from "./types";

/**
 * Progresso 0–100. Concluída = 100. Por etapas: % concluídas (sem etapas = 0).
 * Numérica: valor atual / alvo. "Só concluir": 0 até ser concluída.
 */
export function goalProgress(g: Pick<Goal, "type" | "status" | "steps" | "currentValue" | "targetValue">): number {
  if (g.status === "completed") return 100;
  if (g.type === "numeric") {
    if (!g.targetValue || g.targetValue <= 0) return 0;
    return Math.max(0, Math.min(100, Math.floor((g.currentValue / g.targetValue) * 100)));
  }
  if (g.type === "milestones") {
    if (!g.steps.length) return 0;
    return Math.round((g.steps.filter((s) => s.done).length / g.steps.length) * 100);
  }
  return 0;
}

/** "3 de 12 livros" — números no formato brasileiro. */
export function numericProgressText(g: Pick<Goal, "currentValue" | "targetValue" | "unit">): string {
  const fmt = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
  return `${fmt.format(g.currentValue)} de ${fmt.format(g.targetValue ?? 0)} ${g.unit ?? ""}`.trim();
}

export function isOpenGoal(g: Pick<Goal, "status">): boolean {
  return g.status === "not_started" || g.status === "in_progress" || g.status === "paused";
}

/** Texto do prazo: "vence hoje", "faltam 5 dias", "atrasada há 2 dias". */
export function deadlineText(dueDate: DateOnly | null, today: DateOnly): { text: string; late: boolean } | null {
  if (!dueDate) return null;
  const d = diffDays(dueDate, today);
  if (d === 0) return { text: "vence hoje", late: false };
  if (d > 0) return { text: d === 1 ? "falta 1 dia" : `faltam ${d} dias`, late: false };
  return { text: d === -1 ? "atrasada há 1 dia" : `atrasada há ${-d} dias`, late: true };
}
