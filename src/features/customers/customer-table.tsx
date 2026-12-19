import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createCustomerColumns } from "@/features/customers/columns";
import { MOCK_CUSTOMERS } from "@/features/customers/mock-data";
import type { Customer, CustomerStatus } from "@/features/customers/types";
import { normalizeLanguage } from "@/i18n";
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  parseLocalCalendarDate,
} from "@/lib/date-utils";

const SEARCHABLE_COLUMNS = ["name", "email", "phone"] as const;

export function CustomerTable() {
  const { t, i18n } = useTranslation();
  const activeLanguage = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);

  const [customers, setCustomers] = useState<Customer[]>(() => MOCK_CUSTOMERS);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const columns = useMemo(
    () =>
      createCustomerColumns({
        t,
        language: activeLanguage,
        onViewCustomer: (customer) => setViewingCustomer(customer),
        onEditCustomer: (customer) => setEditingCustomer({ ...customer }),
      }),
    [t, activeLanguage],
  );

  const labels = useMemo(
    () => ({
      searchLabel: t("customers.searchLabel"),
      searchPlaceholder: t("customers.searchPlaceholder"),
      clearSearch: t("customers.clearSearch"),
      emptyTitle: t("customers.empty.title"),
      emptyDescription: t("customers.empty.description"),
      previous: t("customers.pagination.previous"),
      next: t("customers.pagination.next"),
      formatSelectedCount: (selected: number, total: number) =>
        t("customers.selectedCount", {
          selected: formatLocalizedNumber(selected, activeLanguage),
          total: formatLocalizedNumber(total, activeLanguage),
        }),
      formatPageInfo: (current: number, total: number) =>
        t("customers.pagination.pageInfo", {
          current: formatLocalizedNumber(current, activeLanguage),
          total: formatLocalizedNumber(total, activeLanguage),
        }),
    }),
    [t, activeLanguage],
  );

  const handleSaveEdit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingCustomer) return;
    setCustomers((prev) =>
      prev.map((item) => (item.id === editingCustomer.id ? editingCustomer : item)),
    );
    setEditingCustomer(null);
  };

  return (
    <>
      <Card data-testid="customer-table-section">
        <CardHeader>
          <CardTitle className="text-xl">{t("customers.title")}</CardTitle>
          <CardDescription>{t("customers.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={customers}
            labels={labels}
            searchableColumnIds={SEARCHABLE_COLUMNS}
            pageSize={5}
          />
        </CardContent>
      </Card>

      <Dialog
        open={viewingCustomer !== null}
        onOpenChange={(open) => {
          if (!open) setViewingCustomer(null);
        }}
      >
        <DialogContent data-testid="view-customer-dialog">
          <DialogHeader>
            <DialogTitle>{t("customers.dialogs.viewTitle")}</DialogTitle>
            <DialogDescription>{t("customers.dialogs.viewDescription")}</DialogDescription>
          </DialogHeader>

          {viewingCustomer ? (
            <dl className="grid gap-3 py-2 text-sm">
              <div className="flex items-center justify-between border-b pb-2">
                <dt className="text-muted-foreground">{t("customers.dialogs.customerId")}</dt>
                <dd dir="ltr" className="font-mono text-xs">
                  {viewingCustomer.id}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <dt className="text-muted-foreground">{t("customers.columns.name")}</dt>
                <dd className="font-medium">{viewingCustomer.name}</dd>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <dt className="text-muted-foreground">{t("customers.columns.email")}</dt>
                <dd dir="ltr" className="font-mono text-xs">
                  {viewingCustomer.email}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <dt className="text-muted-foreground">{t("customers.columns.phone")}</dt>
                <dd dir="ltr" className="tabular-nums">
                  {viewingCustomer.phone}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <dt className="text-muted-foreground">{t("customers.columns.status")}</dt>
                <dd>
                  <Badge variant={viewingCustomer.status === "active" ? "default" : "secondary"}>
                    {viewingCustomer.status === "active"
                      ? t("customers.status.active")
                      : t("customers.status.inactive")}
                  </Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t("customers.columns.createdAt")}</dt>
                <dd>
                  {formatLocalizedDate(
                    parseLocalCalendarDate(viewingCustomer.createdAt),
                    activeLanguage,
                  )}
                </dd>
              </div>
            </dl>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setViewingCustomer(null)}>
              {t("customers.dialogs.close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editingCustomer !== null}
        onOpenChange={(open) => {
          if (!open) setEditingCustomer(null);
        }}
      >
        <DialogContent data-testid="edit-customer-dialog">
          <DialogHeader>
            <DialogTitle>{t("customers.dialogs.editTitle")}</DialogTitle>
            <DialogDescription>{t("customers.dialogs.editDescription")}</DialogDescription>
          </DialogHeader>

          {editingCustomer ? (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-customer-name">{t("customers.columns.name")}</Label>
                <Input
                  id="edit-customer-name"
                  value={editingCustomer.name}
                  onChange={(event) =>
                    setEditingCustomer({ ...editingCustomer, name: event.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-customer-email">{t("customers.columns.email")}</Label>
                <Input
                  id="edit-customer-email"
                  type="email"
                  dir="ltr"
                  value={editingCustomer.email}
                  onChange={(event) =>
                    setEditingCustomer({ ...editingCustomer, email: event.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-customer-phone">{t("customers.columns.phone")}</Label>
                <Input
                  id="edit-customer-phone"
                  dir="ltr"
                  value={editingCustomer.phone}
                  onChange={(event) =>
                    setEditingCustomer({ ...editingCustomer, phone: event.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-customer-status">{t("customers.columns.status")}</Label>
                <Select
                  value={editingCustomer.status}
                  onValueChange={(value: CustomerStatus) =>
                    setEditingCustomer({ ...editingCustomer, status: value })
                  }
                >
                  <SelectTrigger id="edit-customer-status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">{t("customers.status.active")}</SelectItem>
                    <SelectItem value="inactive">{t("customers.status.inactive")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter className="gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setEditingCustomer(null)}>
                  {t("customers.dialogs.cancel")}
                </Button>
                <Button type="submit">{t("customers.dialogs.save")}</Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
