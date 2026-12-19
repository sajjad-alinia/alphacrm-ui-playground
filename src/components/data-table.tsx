import {
  useTable,
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useState } from "react";
import { dataTableFeatures, type DataTableFeatures } from "@/components/data-table-features";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface DataTableLabels {
  searchLabel: string;
  searchPlaceholder: string;
  clearSearch: string;
  emptyTitle: string;
  emptyDescription: string;
  previous: string;
  next: string;
  formatSelectedCount: (selected: number, total: number) => string;
  formatPageInfo: (current: number, total: number) => string;
}

interface DataTableProps<TData extends { id: string }> {
  columns: ColumnDef<DataTableFeatures, TData, unknown>[];
  data: TData[];
  labels: DataTableLabels;
  searchableColumnIds?: ReadonlyArray<string>;
  pageSize?: number;
}

const DEFAULT_PAGE_SIZE = 5;

export function DataTable<TData extends { id: string }>({
  columns,
  data,
  labels,
  searchableColumnIds,
  pageSize = DEFAULT_PAGE_SIZE,
}: DataTableProps<TData>) {
  const [globalFilter, setGlobalFilter] = useState<string>("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
    getRowId: (row) => row.id,
    globalFilterFn: "includesString",
    getColumnCanGlobalFilter: (column) =>
      searchableColumnIds ? searchableColumnIds.includes(column.id) : true,
    state: {
      globalFilter,
      sorting,
      rowSelection,
      pagination,
    },
    onGlobalFilterChange: (updater) => {
      setGlobalFilter((prev) => (typeof updater === "function" ? updater(prev) : String(updater)));
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
  });

  const rows = table.getRowModel().rows;
  const totalFilteredRows = table.getFilteredRowModel().rows.length;
  const selectedFilteredRows = table.getFilteredSelectedRowModel().rows.length;
  const pageCount = Math.max(1, table.getPageCount());
  const currentPage = Math.min(pageCount, pagination.pageIndex + 1);

  return (
    <div className="space-y-4" data-testid="customer-data-table">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={globalFilter}
            aria-label={labels.searchLabel}
            placeholder={labels.searchPlaceholder}
            data-testid="table-search-input"
            onChange={(event) => table.setGlobalFilter(event.target.value)}
            className="ps-9 pe-9"
          />
          {globalFilter ? (
            <button
              type="button"
              aria-label={labels.clearSearch}
              data-testid="table-clear-search"
              onClick={() => table.setGlobalFilter("")}
              className="text-muted-foreground hover:text-foreground absolute end-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-0.5"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <p
          data-testid="table-selected-summary"
          className="text-muted-foreground text-xs font-medium sm:text-sm"
        >
          {labels.formatSelectedCount(selectedFilteredRows, totalFilteredRows)}
        </p>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  data-testid={`customer-row-${row.id}`}
                >
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-28 text-center">
                  <div className="space-y-1 py-4" data-testid="table-empty-state">
                    <p className="text-sm font-semibold">{labels.emptyTitle}</p>
                    <p className="text-muted-foreground text-xs">{labels.emptyDescription}</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p data-testid="table-page-info" className="text-muted-foreground text-xs sm:text-sm">
          {labels.formatPageInfo(
            table.getPageCount() === 0 ? 0 : currentPage,
            table.getPageCount(),
          )}
        </p>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-testid="table-prev-page"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
            <span>{labels.previous}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-testid="table-next-page"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            <span>{labels.next}</span>
            <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
