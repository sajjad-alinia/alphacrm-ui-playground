import { createColumnHelper, type ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import { ArrowDown, ArrowUp, ArrowUpDown, Eye, MoreHorizontal, Pencil } from "lucide-react";
import type { DataTableFeatures } from "@/components/data-table-features";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Customer } from "@/features/customers/types";
import type { SupportedLanguage } from "@/i18n";
import { formatLocalizedDate, parseLocalCalendarDate } from "@/lib/date-utils";

const columnHelper = createColumnHelper<DataTableFeatures, Customer>();

interface CreateCustomerColumnsOptions {
  t: TFunction;
  language: SupportedLanguage;
  onViewCustomer: (customer: Customer) => void;
  onEditCustomer: (customer: Customer) => void;
}

export function createCustomerColumns({
  t,
  language,
  onViewCustomer,
  onEditCustomer,
}: CreateCustomerColumnsOptions): ColumnDef<DataTableFeatures, Customer, unknown>[] {
  return [
    columnHelper.display({
      id: "select",
      enableSorting: false,
      enableGlobalFilter: false,
      header: ({ table }) => (
        <div className="flex items-center">
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(Boolean(value))}
            aria-label={t("customers.columns.selectAll")}
            data-testid="select-all-rows"
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
            aria-label={t("customers.columns.selectRow", { name: row.original.name })}
            data-testid={`select-row-${row.original.id}`}
          />
        </div>
      ),
    }),
    columnHelper.accessor("name", {
      id: "name",
      enableSorting: true,
      enableGlobalFilter: true,
      sortFn: "text",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-testid="sort-name-btn"
            onClick={() => column.toggleSorting(sorted === "asc")}
            className="-ms-3 h-8 font-semibold"
          >
            <span>{t("customers.columns.name")}</span>
            {sorted === "asc" ? (
              <ArrowUp className="size-3.5" aria-hidden="true" />
            ) : sorted === "desc" ? (
              <ArrowDown className="size-3.5" aria-hidden="true" />
            ) : (
              <ArrowUpDown className="text-muted-foreground size-3.5" aria-hidden="true" />
            )}
          </Button>
        );
      },
      cell: ({ row }) => (
        <span data-testid="customer-name-cell" className="font-medium">
          {row.original.name}
        </span>
      ),
    }),
    columnHelper.accessor("email", {
      id: "email",
      enableSorting: false,
      enableGlobalFilter: true,
      header: () => <span>{t("customers.columns.email")}</span>,
      cell: ({ row }) => (
        <span dir="ltr" className="text-muted-foreground inline-block font-mono text-xs sm:text-sm">
          {row.original.email}
        </span>
      ),
    }),
    columnHelper.accessor("phone", {
      id: "phone",
      enableSorting: false,
      enableGlobalFilter: true,
      header: () => <span>{t("customers.columns.phone")}</span>,
      cell: ({ row }) => (
        <span dir="ltr" className="inline-block tabular-nums">
          {row.original.phone}
        </span>
      ),
    }),
    columnHelper.accessor("status", {
      id: "status",
      enableSorting: false,
      enableGlobalFilter: false,
      header: () => <span>{t("customers.columns.status")}</span>,
      cell: ({ row }) => {
        const isActive = row.original.status === "active";
        return (
          <Badge variant={isActive ? "default" : "secondary"}>
            {isActive ? t("customers.status.active") : t("customers.status.inactive")}
          </Badge>
        );
      },
    }),
    columnHelper.accessor("createdAt", {
      id: "createdAt",
      enableSorting: true,
      enableGlobalFilter: false,
      sortFn: "alphanumeric",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-testid="sort-created-at-btn"
            onClick={() => column.toggleSorting(sorted === "asc")}
            className="-ms-3 h-8 font-semibold"
          >
            <span>{t("customers.columns.createdAt")}</span>
            {sorted === "asc" ? (
              <ArrowUp className="size-3.5" aria-hidden="true" />
            ) : sorted === "desc" ? (
              <ArrowDown className="size-3.5" aria-hidden="true" />
            ) : (
              <ArrowUpDown className="text-muted-foreground size-3.5" aria-hidden="true" />
            )}
          </Button>
        );
      },
      cell: ({ row }) => {
        const date = parseLocalCalendarDate(row.original.createdAt);
        return (
          <span data-testid="customer-date-cell" className="tabular-nums">
            {formatLocalizedDate(date, language)}
          </span>
        );
      },
    }),
    columnHelper.display({
      id: "actions",
      enableSorting: false,
      enableGlobalFilter: false,
      header: () => <span className="sr-only">{t("customers.columns.actions")}</span>,
      cell: ({ row }) => {
        const customer = row.original;
        return (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  data-testid={`row-actions-${customer.id}`}
                  aria-label={t("customers.actions.openMenu", { name: customer.name })}
                  className="size-8"
                >
                  <MoreHorizontal className="size-4" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{t("customers.actions.menuLabel")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onViewCustomer(customer)}>
                  <Eye className="size-4" aria-hidden="true" />
                  <span>{t("customers.actions.view")}</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEditCustomer(customer)}>
                  <Pencil className="size-4" aria-hidden="true" />
                  <span>{t("customers.actions.edit")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    }),
  ] as ColumnDef<DataTableFeatures, Customer, unknown>[];
}
