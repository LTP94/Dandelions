"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const ALL = "__all__";

export type FilterOption = { value: string; label: string };

export function FilterSelect({
  value,
  onChange,
  options,
  placeholder,
  allLabel = "Todas",
  className,
  ariaLabel,
}: {
  value?: string;
  onChange: (value: string | undefined) => void;
  options: FilterOption[];
  placeholder: string;
  allLabel?: string;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(v) => onChange(v === ALL ? undefined : v)}
    >
      <SelectTrigger
        size="sm"
        aria-label={ariaLabel ?? placeholder}
        className={cn("h-9 min-w-[9rem] bg-card", className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
