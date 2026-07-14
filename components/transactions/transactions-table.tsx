"use client";

import { useMemo, useState } from "react";
import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { TransactionTypeBadge } from "@/components/transactions/transaction-type-badge";
import { TransactionStatusBadge } from "@/components/transactions/transaction-status-badge";
import { OriginBadge } from "@/components/transactions/origin-badge";
import { formatCurrency, formatDateShort } from "@/lib/finance/formatters";
import {
  brandById,
  costCenterById,
  locationById,
} from "@/lib/finance/mock-data";
import { paymentLabels } from "@/lib/finance/labels";
import { downloadTransactionsCsv } from "@/lib/finance/csv";
import type { FinancialTransaction } from "@/lib/finance/types";
import { cn } from "@/lib/utils";

function SortHeader({
  label,
  onClick,
  className,
}: {
  label: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 font-medium hover:text-foreground",
        className,
      )}
    >
      {label}
      <ArrowUpDown className="size-3 text-muted-foreground" />
    </button>
  );
}

export function TransactionsTable({
  data,
  search,
  onSearchChange,
  onView,
  onEdit,
  onDelete,
}: {
  data: FinancialTransaction[];
  search?: string;
  onSearchChange: (value: string) => void;
  onView: (t: FinancialTransaction) => void;
  onEdit?: (t: FinancialTransaction) => void;
  onDelete: (t: FinancialTransaction) => void;
}) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "date", desc: true },
  ]);

  const columns = useMemo<ColumnDef<FinancialTransaction>[]>(
    () => [
      {
        accessorKey: "date",
        header: ({ column }) => (
          <SortHeader
            label="Fecha"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }
          />
        ),
        cell: ({ row }) => (
          <span className="whitespace-nowrap tabular-nums">
            {formatDateShort(row.original.date)}
          </span>
        ),
      },
      {
        accessorKey: "type",
        header: "Tipo",
        cell: ({ row }) => <TransactionTypeBadge type={row.original.type} />,
      },
      {
        id: "brand",
        header: "Marca",
        accessorFn: (t) => brandById.get(t.brandId)?.name ?? t.brandId,
        cell: ({ getValue }) => (
          <span className="whitespace-nowrap">{String(getValue())}</span>
        ),
      },
      {
        id: "location",
        header: "Local",
        accessorFn: (t) => locationById.get(t.locationId)?.name ?? t.locationId,
        cell: ({ getValue }) => (
          <span className="whitespace-nowrap">{String(getValue())}</span>
        ),
      },
      {
        id: "costCenter",
        header: "Centro de costo",
        accessorFn: (t) =>
          t.costCenterId ? (costCenterById.get(t.costCenterId)?.name ?? "—") : "—",
        cell: ({ getValue }) => (
          <span className="whitespace-nowrap text-muted-foreground">
            {String(getValue())}
          </span>
        ),
      },
      {
        accessorKey: "category",
        header: "Categoría",
        cell: ({ row }) => (
          <span className="whitespace-nowrap">{row.original.category}</span>
        ),
      },
      {
        accessorKey: "description",
        header: "Descripción",
        cell: ({ row }) => (
          <span className="block max-w-[220px] truncate" title={row.original.description}>
            {row.original.description}
          </span>
        ),
      },
      {
        accessorKey: "amount",
        header: ({ column }) => (
          <SortHeader
            label="Monto"
            className="justify-end"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }
          />
        ),
        cell: ({ row }) => (
          <span
            className={cn(
              "block whitespace-nowrap text-right font-medium tabular-nums",
              row.original.type === "income" ? "text-income" : "text-expense",
            )}
          >
            {row.original.type === "income" ? "+" : "−"}
            {formatCurrency(row.original.amount)}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Estado",
        cell: ({ row }) => <TransactionStatusBadge status={row.original.status} />,
      },
      {
        id: "payment",
        header: "Método",
        accessorFn: (t) => (t.paymentMethod ? paymentLabels[t.paymentMethod] : "—"),
        cell: ({ getValue }) => (
          <span className="whitespace-nowrap text-muted-foreground">
            {String(getValue())}
          </span>
        ),
      },
      {
        id: "origin",
        header: "Origen",
        cell: ({ row }) => <OriginBadge transaction={row.original} />,
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-8">
                <MoreHorizontal className="size-4" />
                <span className="sr-only">Acciones</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(row.original)}>
                <Eye className="size-4" />
                Ver detalle
              </DropdownMenuItem>
              {onEdit ? (
                <DropdownMenuItem onClick={() => onEdit(row.original)}>
                  <Pencil className="size-4" />
                  Editar
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => onDelete(row.original)}
              >
                <Trash2 className="size-4" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [onView, onEdit, onDelete],
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 12 } },
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search ?? ""}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por descripción, categoría…"
            className="h-9 pl-8"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {data.length} movimiento{data.length === 1 ? "" : "s"}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadTransactionsCsv(data)}
            disabled={data.length === 0}
          >
            <Download className="size-4" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {data.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No hay movimientos para este filtro"
          description="Ajuste los filtros o el término de búsqueda para ver resultados."
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border">
            <Table className="min-w-[1000px]">
              <TableHeader>
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id} className="bg-muted/40 hover:bg-muted/40">
                    {hg.headers.map((header) => (
                      <TableHead key={header.id} className="whitespace-nowrap">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="py-2.5">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Página {table.getState().pagination.pageIndex + 1} de{" "}
              {table.getPageCount()}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeft className="size-4" />
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Siguiente
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
