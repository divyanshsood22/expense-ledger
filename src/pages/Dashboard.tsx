import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import NotificationSettings from "@/components/NotificationSettings";
import { CalendarDays, Pencil, Plus, Receipt, Trash2, Wallet } from "lucide-react";
import { addExpense, listExpenses, updateExpense, deleteExpense, ApiError } from "@/lib/api";
import { formatPaise, parseRupeesToPaise } from "@/lib/money";
import { todayInIST, currentMonthInIST } from "@/lib/dates";
import type { Expense } from "@/types/expense";

export default function Dashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchExpenses = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const { expenses } = await listExpenses();
      setExpenses(expenses);
    } catch {
      setLoadError("Couldn't load expenses. Please refresh the page.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const today = todayInIST();
  const currentMonth = currentMonthInIST();

  const todayExpenses = expenses.filter((e) => e.expense_date === today);
  const todayTotalPaise = todayExpenses.reduce((sum, e) => sum + e.amount_paise, 0);
  const monthTotalPaise = expenses
    .filter((e) => e.expense_date.startsWith(currentMonth))
    .reduce((sum, e) => sum + e.amount_paise, 0);

  async function handleAddExpense(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const amountPaise = parseRupeesToPaise(amount);
    if (amountPaise === null) {
      setFormError("Enter a valid amount, e.g. 150 or 150.50.");
      return;
    }

    setIsSubmitting(true);
    try {
      await addExpense({
        amount_paise: amountPaise,
        description: description.trim() || undefined,
      });
      setAmount("");
      setDescription("");
      await fetchExpenses();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Couldn't add expense. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function openEdit(expense: Expense) {
    setEditingExpense(expense);
    setEditAmount((expense.amount_paise / 100).toString());
    setEditDescription(expense.description ?? "");
    setEditError(null);
  }

  function closeEdit(open: boolean) {
    if (!open) {
      setEditingExpense(null);
      setEditError(null);
    }
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editingExpense) return;
    setEditError(null);

    const amountPaise = parseRupeesToPaise(editAmount);
    if (amountPaise === null) {
      setEditError("Enter a valid amount, e.g. 150 or 150.50.");
      return;
    }

    setIsEditSubmitting(true);
    try {
      await updateExpense(editingExpense.id, {
        amount_paise: amountPaise,
        description: editDescription.trim() || undefined,
      });
      setEditingExpense(null);
      await fetchExpenses();
    } catch (err) {
      setEditError(err instanceof ApiError ? err.message : "Couldn't save changes. Try again.");
    } finally {
      setIsEditSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deletingExpense) return;
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await deleteExpense(deletingExpense.id);
      setDeletingExpense(null);
      await fetchExpenses();
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : "Couldn't delete expense. Try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Hero totals */}
      <section className="ink-panel relative overflow-hidden rounded-[2rem] px-6 py-8 sm:px-10 sm:py-10">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-soft">
          <Wallet className="size-4" /> Overview
        </p>
        <div className="mt-7 grid gap-8 sm:grid-cols-2">
          <div>
            <p className="text-sm text-[#f6f1e7]/60">Spent today</p>
            <p className="mt-2 font-serif text-5xl tabular-nums leading-none text-[#f6f1e7] sm:text-6xl">
              {formatPaise(todayTotalPaise)}
            </p>
            <p className="mt-3 text-xs tracking-wide text-[#f6f1e7]/50">
              {todayExpenses.length === 0
                ? "No expenses yet today"
                : `${todayExpenses.length} ${todayExpenses.length === 1 ? "expense" : "expenses"} today`}
            </p>
          </div>
          <div className="border-t border-white/10 pt-7 sm:border-l sm:border-t-0 sm:pl-10 sm:pt-0">
            <p className="flex items-center gap-2 text-sm text-[#f6f1e7]/60">
              <CalendarDays className="size-4 text-gold-soft" /> This month
            </p>
            <p className="mt-2 font-serif text-5xl tabular-nums leading-none text-gold-pale sm:text-6xl">
              {formatPaise(monthTotalPaise)}
            </p>
            <div className="gold-rule mt-5 w-32 opacity-80" />
          </div>
        </div>
      </section>

      {/* Add expense */}
      <section className="lux-card px-6 py-7 sm:px-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-2xl text-foreground">Add an expense</h2>
          <span className="eyebrow hidden sm:block">Quick entry</span>
        </div>
        <form
          onSubmit={handleAddExpense}
          className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end"
        >
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="amount" className="eyebrow">
              Amount (₹)
            </Label>
            <Input
              id="amount"
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={isSubmitting}
              autoFocus
              className="h-14 rounded-2xl border-input bg-background/60 px-4 font-serif text-2xl tabular-nums shadow-inner transition-all placeholder:text-muted-foreground/40 focus-visible:border-gold focus-visible:bg-card focus-visible:ring-4 focus-visible:ring-gold/15"
            />
          </div>
          <div className="flex flex-[1.4] flex-col gap-2">
            <Label htmlFor="description" className="eyebrow">
              Description <span className="normal-case tracking-normal text-muted-foreground/70">(optional)</span>
            </Label>
            <Input
              id="description"
              type="text"
              placeholder="Lunch, petrol, groceries…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              className="h-14 rounded-2xl border-input bg-background/60 px-4 text-base shadow-inner transition-all placeholder:text-muted-foreground/50 focus-visible:border-gold focus-visible:bg-card focus-visible:ring-4 focus-visible:ring-gold/15"
            />
          </div>
          <Button
            type="submit"
            disabled={!amount || isSubmitting}
            className="h-14 rounded-2xl bg-ink px-7 text-[15px] font-medium text-[#f6f1e7] shadow-lux transition-all hover:bg-ink-soft hover:shadow-lux-lg disabled:opacity-40 sm:w-36"
          >
            <Plus className="size-4 text-gold-soft" />
            {isSubmitting ? "Adding…" : "Add"}
          </Button>
        </form>
        {formError && (
          <p role="alert" className="mt-4 rounded-2xl border border-destructive/25 bg-destructive/[0.06] px-4 py-3 text-sm text-destructive animate-fade-in">
            {formError}
          </p>
        )}
      </section>

      {/* Today's expenses */}
      <section className="lux-card px-6 py-7 sm:px-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-2xl text-foreground">Today's expenses</h2>
          {todayExpenses.length > 0 && (
            <span className="text-sm tabular-nums text-muted-foreground">
              Total <span className="font-medium text-foreground">{formatPaise(todayTotalPaise)}</span>
            </span>
          )}
        </div>
        <div className="mt-4">
          {isLoading ? (
            <div className="flex flex-col gap-3 py-2" aria-label="Loading expenses">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-2xl bg-secondary/70" />
              ))}
            </div>
          ) : loadError ? (
            <p className="rounded-2xl border border-destructive/25 bg-destructive/[0.06] px-4 py-3 text-sm text-destructive">{loadError}</p>
          ) : todayExpenses.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-gold">
                <Receipt className="size-5" />
              </span>
              <p className="font-serif text-xl text-foreground">A clean slate</p>
              <p className="max-w-xs text-sm text-muted-foreground">
                No expenses yet today. Add your first one above.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {todayExpenses.map((expense) => (
                <li
                  key={expense.id}
                  className="group -mx-3 flex items-center justify-between gap-4 rounded-2xl px-3 py-3.5 transition-colors hover:bg-secondary/50"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold-pale bg-gold-pale/40 font-serif text-sm text-gold">
                      {(expense.description?.trim()?.[0] ?? "₹").toUpperCase()}
                    </span>
                    <span className="truncate text-[15px] text-foreground">
                      {expense.description || "—"}
                    </span>
                  </span>
                  <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                    <span className="mr-1 font-serif text-lg tabular-nums text-foreground">
                      {formatPaise(expense.amount_paise)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openEdit(expense)}
                      aria-label={`Edit ${expense.description || "expense"}`}
                      className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-all hover:bg-card hover:text-foreground hover:shadow-lux"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingExpense(expense)}
                      aria-label={`Delete ${expense.description || "expense"}`}
                      className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-all hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <NotificationSettings />

      <Dialog open={editingExpense !== null} onOpenChange={closeEdit}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl font-normal">Edit expense</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-amount" className="text-xs text-muted-foreground">
                Amount
              </Label>
              <Input
                id="edit-amount"
                type="text"
                inputMode="decimal"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                disabled={isEditSubmitting}
                autoFocus
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-description" className="text-xs text-muted-foreground">
                Description
              </Label>
              <Input
                id="edit-description"
                type="text"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                disabled={isEditSubmitting}
              />
            </div>
            {editError && (
              <p role="alert" className="text-sm text-destructive">
                {editError}
              </p>
            )}
            <DialogFooter>
              <Button type="submit" disabled={!editAmount || isEditSubmitting}>
                {isEditSubmitting ? "Saving…" : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deletingExpense !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingExpense(null);
            setDeleteError(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl font-normal">
              Delete this expense?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deletingExpense &&
                `${deletingExpense.description || "This expense"} — ${formatPaise(
                  deletingExpense.amount_paise,
                )}. This can't be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && (
            <p role="alert" className="text-sm text-destructive">
              {deleteError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}