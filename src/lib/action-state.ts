/** Estado padrão retornado pelas Server Actions usadas com useActionState. */
export interface ActionState {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** Valores enviados, para repopular o formulário após erro. */
  values?: Record<string, string>;
}

export const initialActionState: ActionState = { ok: false };

export function formValues(formData: FormData, keys: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of keys) {
    const v = formData.get(k);
    if (typeof v === "string") out[k] = v;
  }
  return out;
}
