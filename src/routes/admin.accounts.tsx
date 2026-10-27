import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import {
  AdminCardSection,
  AdminEmpty,
  AdminField,
  AdminFetchingBar,
  AdminPageHeader,
  adminInputClass,
} from "@/components/admin/AdminUi";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useAdminLedgerEntries,
  useDeleteLedgerEntry,
  useSaveLedgerEntry,
} from "@/hooks/use-admin-cms";
import { nowIso } from "@/lib/cms/admin-utils";
import { useAdminI18n } from "@/providers/LocaleProvider";
import type { LedgerEntry, LedgerEntryType } from "@/types/cms";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/accounts")({
  component: AdminAccountsPage,
});

type FormState = {
  date: string;
  type: LedgerEntryType;
  title: string;
  amount: string;
  note: string;
};

function todayYmd() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function emptyForm(): FormState {
  return {
    date: todayYmd(),
    type: "income",
    title: "",
    amount: "",
    note: "",
  };
}

function formatMoney(amount: number, locale: string, currencyLabel: string) {
  try {
    const formatted = new Intl.NumberFormat(locale === "en" ? "en-EG" : "ar-EG", {
      maximumFractionDigits: 2,
    }).format(amount);
    return `${formatted} ${currencyLabel}`;
  } catch {
    return `${amount} ${currencyLabel}`;
  }
}

function formatEntryDate(ymd: string, locale: string, dash: string) {
  if (!ymd) return dash;
  try {
    return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "ar-EG", {
      dateStyle: "medium",
    }).format(new Date(`${ymd}T12:00:00`));
  } catch {
    return ymd;
  }
}

function AdminAccountsPage() {
  const { a, locale } = useAdminI18n();
  const { data = [], isFetching } = useAdminLedgerEntries();
  const save = useSaveLedgerEntry();
  const remove = useDeleteLedgerEntry();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    let withdrawal = 0;
    for (const row of data) {
      if (row.type === "income") income += row.amount;
      else if (row.type === "withdrawal") withdrawal += row.amount;
      else expense += row.amount;
    }
    return { income, expense, withdrawal, balance: income - expense - withdrawal };
  }, [data]);

  function typeLabel(type: LedgerEntryType) {
    if (type === "income") return a.accountsIncome;
    if (type === "withdrawal") return a.accountsWithdrawal;
    return a.accountsExpense;
  }

  function typeBadgeClass(type: LedgerEntryType) {
    if (type === "income") return "bg-emerald-50 text-emerald-800";
    if (type === "withdrawal") return "bg-amber-50 text-amber-900";
    return "bg-rose-50 text-rose-800";
  }

  const patch = (p: Partial<FormState>) => setForm((f) => ({ ...f, ...p }));

  function startEdit(entry: LedgerEntry) {
    setEditingId(entry.id);
    setError("");
    setForm({
      date: entry.date || todayYmd(),
      type: entry.type,
      title: entry.title,
      amount: String(entry.amount),
      note: entry.note ?? "",
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setError("");
    setForm(emptyForm());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const title = form.title.trim();
    const amount = Number(String(form.amount).replace(/,/g, ""));
    if (!title) {
      setError(a.accountsTitleField);
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError(a.accountsAmount);
      return;
    }
    const id = editingId ?? `ledger-${Date.now()}`;
    const existing = editingId ? data.find((row) => row.id === editingId) : undefined;
    const payload: Omit<LedgerEntry, "id"> = {
      date: form.date || todayYmd(),
      type: form.type,
      title,
      amount,
      currency: "EGP",
      note: form.note.trim() || undefined,
      createdAt: existing?.createdAt ?? nowIso(),
      updatedAt: nowIso(),
    };
    await save.mutateAsync({ id, data: payload });
    cancelEdit();
  }

  async function handleDelete(id: string) {
    if (!window.confirm(a.confirmDeleteLedger)) return;
    await remove.mutateAsync(id);
    if (editingId === id) cancelEdit();
  }

  return (
    <div>
      <AdminPageHeader title={a.accountsTitle} description={a.accountsDesc} />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="admin-card rounded-xl border border-border p-4">
          <p className="text-xs font-medium text-muted-foreground">{a.accountsTotalIncome}</p>
          <p className="mt-1 text-lg font-bold text-emerald-700">
            {formatMoney(totals.income, locale, a.accountsCurrency)}
          </p>
        </div>
        <div className="admin-card rounded-xl border border-border p-4">
          <p className="text-xs font-medium text-muted-foreground">{a.accountsTotalExpense}</p>
          <p className="mt-1 text-lg font-bold text-rose-700">
            {formatMoney(totals.expense, locale, a.accountsCurrency)}
          </p>
        </div>
        <div className="admin-card rounded-xl border border-border p-4">
          <p className="text-xs font-medium text-muted-foreground">{a.accountsTotalWithdrawal}</p>
          <p className="mt-1 text-lg font-bold text-amber-800">
            {formatMoney(totals.withdrawal, locale, a.accountsCurrency)}
          </p>
        </div>
        <div className="admin-card rounded-xl border border-border p-4">
          <p className="text-xs font-medium text-muted-foreground">{a.accountsBalance}</p>
          <p
            className={cn(
              "mt-1 text-lg font-bold",
              totals.balance >= 0 ? "text-[var(--admin-primary,#1149b0)]" : "text-rose-700",
            )}
          >
            {formatMoney(totals.balance, locale, a.accountsCurrency)}
          </p>
        </div>
      </div>

      <AdminCardSection
        title={editingId ? a.accountsUpdate : a.accountsAdd}
        description={a.accountsDesc}
        tone="emerald"
      >
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <AdminField label={a.accountsType} id="ledger-type">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={cn(
                  "min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors",
                  form.type === "income"
                    ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                    : "border-border bg-surface text-muted-foreground",
                )}
                onClick={() => patch({ type: "income" })}
              >
                {a.accountsIncome}
              </button>
              <button
                type="button"
                className={cn(
                  "min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors",
                  form.type === "expense"
                    ? "border-rose-600 bg-rose-50 text-rose-800"
                    : "border-border bg-surface text-muted-foreground",
                )}
                onClick={() => patch({ type: "expense" })}
              >
                {a.accountsExpense}
              </button>
              <button
                type="button"
                className={cn(
                  "min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors",
                  form.type === "withdrawal"
                    ? "border-amber-600 bg-amber-50 text-amber-900"
                    : "border-border bg-surface text-muted-foreground",
                )}
                onClick={() => patch({ type: "withdrawal" })}
              >
                {a.accountsWithdrawal}
              </button>
            </div>
          </AdminField>

          <AdminField label={a.colDate} id="ledger-date">
            <input
              id="ledger-date"
              type="date"
              required
              value={form.date}
              onChange={(e) => patch({ date: e.target.value })}
              className={adminInputClass("text-start")}
              dir="ltr"
            />
          </AdminField>

          <AdminField label={a.accountsTitleField} id="ledger-title">
            <input
              id="ledger-title"
              required
              value={form.title}
              onChange={(e) => patch({ title: e.target.value })}
              className={adminInputClass()}
              placeholder={a.accountsTitlePh}
            />
          </AdminField>

          <AdminField label={a.accountsAmount} id="ledger-amount">
            <input
              id="ledger-amount"
              required
              inputMode="decimal"
              value={form.amount}
              onChange={(e) => patch({ amount: e.target.value })}
              className={adminInputClass("text-start")}
              placeholder="11000"
              dir="ltr"
            />
          </AdminField>

          <div className="sm:col-span-2">
            <AdminField label={a.accountsNote} id="ledger-note">
              <input
                id="ledger-note"
                value={form.note}
                onChange={(e) => patch({ note: e.target.value })}
                className={adminInputClass()}
                placeholder={a.accountsNotePh}
              />
            </AdminField>
          </div>

          {error ? (
            <p className="sm:col-span-2 text-sm text-rose-700" role="alert">
              {error}
            </p>
          ) : null}

          <div className="sm:col-span-2 flex flex-wrap gap-2 pt-1">
            <button
              type="submit"
              disabled={save.isPending}
              className="inline-flex min-h-10 items-center justify-center rounded-[var(--admin-radius)] bg-[var(--admin-primary,#1149b0)] px-4 text-sm font-semibold text-white disabled:opacity-60"
            >
              {save.isPending ? a.saving : editingId ? a.accountsUpdate : a.accountsSave}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={cancelEdit}
                className="inline-flex min-h-10 items-center justify-center rounded-[var(--admin-radius)] border border-border bg-surface px-4 text-sm font-semibold"
              >
                {a.accountsCancelEdit}
              </button>
            ) : null}
          </div>
        </form>
      </AdminCardSection>

      <div className="mt-6">
        <AdminFetchingBar show={isFetching} />
        {!isFetching && data.length === 0 && <AdminEmpty message={a.accountsEmpty} />}

        {data.length > 0 && (
          <div className="admin-table-wrap">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{a.colDate}</TableHead>
                  <TableHead>{a.colType}</TableHead>
                  <TableHead>{a.colTitle}</TableHead>
                  <TableHead>{a.colAmount}</TableHead>
                  <TableHead className="w-24 text-end">{a.delete}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatEntryDate(entry.date, locale, a.emDash)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          typeBadgeClass(entry.type),
                        )}
                      >
                        {typeLabel(entry.type)}
                      </span>
                    </TableCell>
                    <TableCell className="max-w-[280px]">
                      <div className="font-medium">{entry.title}</div>
                      {entry.note ? (
                        <div className="mt-0.5 text-xs text-muted-foreground">{entry.note}</div>
                      ) : null}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "whitespace-nowrap font-semibold",
                        entry.type === "income"
                          ? "text-emerald-700"
                          : entry.type === "withdrawal"
                            ? "text-amber-800"
                            : "text-rose-700",
                      )}
                      dir="ltr"
                    >
                      {entry.type === "income" ? "+" : "−"}
                      {formatMoney(entry.amount, locale, a.accountsCurrency)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          className="grid h-10 w-10 place-items-center rounded-[var(--admin-radius)] text-[var(--admin-muted,#5c6785)] transition-colors hover:bg-[var(--admin-surface-muted,#eef2f8)] hover:text-[var(--admin-text,#111c36)]"
                          title={a.edit}
                          aria-label={a.edit}
                          onClick={() => startEdit(entry)}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="grid h-10 w-10 place-items-center rounded-[var(--admin-radius)] text-[var(--admin-muted,#5c6785)] transition-colors hover:bg-rose-50 hover:text-rose-700"
                          title={a.delete}
                          aria-label={a.delete}
                          disabled={remove.isPending}
                          onClick={() => void handleDelete(entry.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
