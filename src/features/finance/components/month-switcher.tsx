import Link from "next/link";
import { IconChevronLeft, IconChevronRight } from "@/components/icons";
import { addMonths, formatMonthYear, type DateOnly } from "@/lib/dates";

export function MonthSwitcher({ month, basePath, extra = "" }: { month: DateOnly; basePath: string; extra?: string }) {
  const link = (m: DateOnly) => `${basePath}?mes=${m.slice(0, 7)}${extra}`;
  return (
    <div className="row-between" style={{ maxWidth: 420 }}>
      <Link className="icon-btn" href={link(addMonths(month, -1))} aria-label="Mês anterior">
        <IconChevronLeft />
      </Link>
      <h2 className="agenda-title" aria-live="polite">
        {formatMonthYear(month)}
      </h2>
      <Link className="icon-btn" href={link(addMonths(month, 1))} aria-label="Próximo mês">
        <IconChevronRight />
      </Link>
    </div>
  );
}
