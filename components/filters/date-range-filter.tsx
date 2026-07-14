"use client";

import { CalendarRange } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { formatDateShort } from "@/lib/finance/formatters";
import { cn } from "@/lib/utils";

function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}
function fromISO(s?: string): Date | undefined {
  if (!s) return undefined;
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

type Preset = { label: string; range: () => { from?: string; to?: string } };

const PRESETS: Preset[] = [
  {
    label: "Este mes",
    range: () => {
      const now = new Date();
      return { from: toISO(new Date(now.getFullYear(), now.getMonth(), 1)), to: toISO(now) };
    },
  },
  {
    label: "Últimos 3 meses",
    range: () => {
      const now = new Date();
      return {
        from: toISO(new Date(now.getFullYear(), now.getMonth() - 2, 1)),
        to: toISO(now),
      };
    },
  },
  {
    label: "Últimos 6 meses",
    range: () => {
      const now = new Date();
      return {
        from: toISO(new Date(now.getFullYear(), now.getMonth() - 5, 1)),
        to: toISO(now),
      };
    },
  },
  { label: "Todo el periodo", range: () => ({ from: undefined, to: undefined }) },
];

export function DateRangeFilter({
  from,
  to,
  onChange,
}: {
  from?: string;
  to?: string;
  onChange: (range: { from?: string; to?: string }) => void;
}) {
  const selected: DateRange | undefined = from
    ? { from: fromISO(from), to: fromISO(to) }
    : undefined;

  const label =
    from || to
      ? `${from ? formatDateShort(from) : "…"} – ${to ? formatDateShort(to) : "…"}`
      : "Todas las fechas";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "h-9 justify-start gap-2 bg-card font-normal",
            !from && !to && "text-muted-foreground",
          )}
        >
          <CalendarRange className="size-4" />
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="flex flex-col gap-1 p-2 sm:flex-row sm:items-stretch">
          <div className="flex min-w-[9rem] flex-col gap-0.5">
            {PRESETS.map((p) => (
              <Button
                key={p.label}
                variant="ghost"
                size="sm"
                className="justify-start font-normal"
                onClick={() => onChange(p.range())}
              >
                {p.label}
              </Button>
            ))}
          </div>
          <Separator orientation="vertical" className="hidden sm:block" />
          <Calendar
            mode="range"
            numberOfMonths={1}
            defaultMonth={fromISO(from)}
            selected={selected}
            onSelect={(range) =>
              onChange({
                from: range?.from ? toISO(range.from) : undefined,
                to: range?.to ? toISO(range.to) : undefined,
              })
            }
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
