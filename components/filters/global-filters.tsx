"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { brands, costCenters, incomeCategories, expenseCategories, locations } from "@/lib/finance/mock-data";
import { statusLabels, typeLabels } from "@/lib/finance/labels";
import { useFinanceFilters } from "@/lib/finance/use-finance-filters";
import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { FilterSelect } from "@/components/filters/filter-select";

const brandOptions = brands.map((b) => ({ value: b.id, label: b.name }));
const locationOptions = locations.map((l) => ({ value: l.id, label: l.name }));
const costCenterOptions = costCenters.map((c) => ({ value: c.id, label: c.name }));
const categoryOptions = [...new Set([...incomeCategories, ...expenseCategories])]
  .sort((a, b) => a.localeCompare(b, "es"))
  .map((c) => ({ value: c, label: c }));
const typeOptions = (Object.entries(typeLabels) as [string, string][]).map(
  ([value, label]) => ({ value, label }),
);
const statusOptions = (Object.entries(statusLabels) as [string, string][]).map(
  ([value, label]) => ({ value, label }),
);

export function GlobalFilters({
  hideType = false,
}: {
  hideType?: boolean;
}) {
  const { filters, setFilters, clearAll, isActive } = useFinanceFilters();

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card/50 p-2.5">
      <DateRangeFilter
        from={filters.from}
        to={filters.to}
        onChange={(range) => setFilters({ from: range.from ?? null, to: range.to ?? null })}
      />
      <FilterSelect
        value={filters.brandId}
        onChange={(v) => setFilters({ brandId: v ?? null })}
        options={brandOptions}
        placeholder="Marca"
        allLabel="Todas las marcas"
        ariaLabel="Filtrar por marca"
      />
      <FilterSelect
        value={filters.locationId}
        onChange={(v) => setFilters({ locationId: v ?? null })}
        options={locationOptions}
        placeholder="Local"
        allLabel="Todos los locales"
        ariaLabel="Filtrar por local"
      />
      <FilterSelect
        value={filters.costCenterId}
        onChange={(v) => setFilters({ costCenterId: v ?? null })}
        options={costCenterOptions}
        placeholder="Centro de costo"
        allLabel="Todos los centros"
        ariaLabel="Filtrar por centro de costo"
      />
      <FilterSelect
        value={filters.category}
        onChange={(v) => setFilters({ category: v ?? null })}
        options={categoryOptions}
        placeholder="Categoría"
        allLabel="Todas las categorías"
        ariaLabel="Filtrar por categoría"
      />
      {!hideType ? (
        <FilterSelect
          value={filters.type === "all" ? undefined : filters.type}
          onChange={(v) =>
            setFilters({ type: (v as "income" | "expense") ?? "all" })
          }
          options={typeOptions}
          placeholder="Tipo"
          allLabel="Ingresos y egresos"
          ariaLabel="Filtrar por tipo"
        />
      ) : null}
      <FilterSelect
        value={filters.status === "all" ? undefined : filters.status}
        onChange={(v) =>
          setFilters({
            status: (v as "paid" | "pending" | "cancelled") ?? "all",
          })
        }
        options={statusOptions}
        placeholder="Estado"
        allLabel="Todos los estados"
        ariaLabel="Filtrar por estado"
      />
      {isActive ? (
        <Button
          variant="ghost"
          size="sm"
          className="h-9 gap-1 text-muted-foreground"
          onClick={clearAll}
        >
          <X className="size-4" />
          Limpiar
        </Button>
      ) : null}
    </div>
  );
}
