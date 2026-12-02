"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { formToObject, runAction } from "@/lib/data/actions";
import type { WeekStart } from "@/lib/dates";
import { setWeekStartsOn } from "./categories";

const schema = z.object({
  weekStartsOn: z.coerce.number({ error: "Escolha um dia." }).int().min(0, "Escolha um dia.").max(6, "Escolha um dia."),
});

export async function updateWeekStartAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(schema, formToObject(formData), async ({ db, user, data }) => {
    await setWeekStartsOn(db, user.id, data.weekStartsOn as WeekStart);
    revalidatePath("/agenda");
    revalidatePath("/habitos");
    revalidatePath("/inicio");
    revalidatePath("/conta");
    return "Preferência de calendário salva.";
  });
}
