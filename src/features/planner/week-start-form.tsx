"use client";

import { useActionState } from "react";
import { initialActionState } from "@/lib/action-state";
import { SelectField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { weekdayOrder, WEEKDAYS_LONG, type WeekStart } from "@/lib/dates";
import { updateWeekStartAction } from "./actions";

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function WeekStartForm({ initial }: { initial: WeekStart }) {
  const [state, action] = useActionState(updateWeekStartAction, initialActionState);
  return (
    <form action={action} className="stack" noValidate>
      {state.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      <SelectField key={String(state.values?.weekStartsOn ?? initial)} label="A semana começa em" name="weekStartsOn" defaultValue={String(state.values?.weekStartsOn ?? initial)} error={state.fieldErrors?.weekStartsOn}>
        {weekdayOrder(1).map((d) => (
          <option key={d} value={d}>
            {capitalize(WEEKDAYS_LONG[d])}
          </option>
        ))}
      </SelectField>
      <div className="form-actions">
        <SubmitButton>Salvar</SubmitButton>
      </div>
    </form>
  );
}
