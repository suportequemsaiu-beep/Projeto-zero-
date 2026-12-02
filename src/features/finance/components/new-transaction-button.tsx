"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { IconPlus } from "@/components/icons";
import type { DateOnly } from "@/lib/dates";
import { TransactionForm, type FinanceRefs } from "./transaction-form";

export function NewTransactionButton({ refs, defaultDate, label = "Novo lançamento" }: { refs: FinanceRefs; defaultDate: DateOnly; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
        <IconPlus width={18} height={18} /> {label}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Novo lançamento">
        {open ? <TransactionForm refs={refs} defaultDate={defaultDate} onDone={() => setOpen(false)} /> : null}
      </Sheet>
    </>
  );
}
