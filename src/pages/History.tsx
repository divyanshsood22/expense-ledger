import { useEffect, useState } from "react";
import { listExpenses, getHistoricalSummaries } from "@/lib/api";
import { formatPaise } from "@/lib/money";
import { currentMonthInIST, shiftMonth, formatMonthLabel, formatDayLabel } from "@/lib/dates";
import type { Expense, HistoricalSummary } from "@/types/expense";
import { ChevronLeft, ChevronRight, Receipt } from "lucide-react";

export default function History() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summaries, setSummaries] = useState<HistoricalSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [month, setMonth] = useState(currentMonthInIST());

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    Promise.all([listExpenses(), getHistoricalSummaries()])
      .then(([expensesRes, summariesRes]) => {
        if (!cancelled) {
          setExpenses(expensesRes.expenses);
          setSummaries(summariesRes.summaries);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError("Couldn't load history. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const [selectedYear, selectedMonthNum] = month.split("-").map(Number);
  const matchingSummary = summaries.find(
    (s) => s.year === selectedYear && s.month === selectedMonthNum,
  );

  const monthExpenses = expenses.filter((e) => e.expense_date.startsWith(month));
  const monthTotalPaise = matchingSummary
    ? matchingSummary.total_paise
    : monthExpenses.reduce((sum, e) => sum + e.amount_paise, 0);

  const days = Array.from(new Set(monthExpenses.map((e) => e.expense_date))).sort((a, b) =>
    b.localeCompare(a),
  );

  const isCurrentMonth = month === currentMonthInIST();

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <section className="ink-panel relative overflow-hidden rounded-[2rem] px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setMonth((m) => shiftMonth(m, -1))}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-[#f6f1e7]/80 transition-all hover:border-gold-soft/60 hover:text-gold-pale"
            aria-label="Previous month"
          >
            <ChevronLeft className="size-5" />
          </button>
          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-soft">
              {formatMonthLabel(month)}
            </p>
            <p className="mt-3 font-serif text-5xl tabular-nums leading-none text-[#f6f1e7] sm:text-6xl">
              {formatPaise(monthTotalPaise)}
            </p>
            <p className="mt-3 text-xs tracking-wide text-[#f6f1e7]/50">Total spent this month</p>
          </div>
          <button
            type="button"
            onClick={() => setMonth((m) => shiftMonth(m, 1))}
            disabled={isCurrentMonth}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-[#f6f1e7]/80 transition-all hover:border-gold-soft/60 hover:text-gold-pale disabled:opacity-25 disabled:hover:border-white/15 disabled:hover:text-[#f6f1e7]/80"
            aria-label="Next month"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </section>

      {isLoading ? (
        <div className="flex flex-col gap-4" aria-label="Loading history">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-[1.75rem] bg-secondary/70" />
          ))}
        </div>
      ) : loadError ? (
        <p className="rounded-[1.75rem] border border-destructive/25 bg-destructive/[0.06] px-6 py-5 text-sm text-destructive">{loadError}</p>
      ) : matchingSummary ? (
        <div className="lux-card px-6 py-10 text-center sm:px-8">
          <p className="font-serif text-2xl text-foreground">Summary only</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            No individual expenses were recorded for this month — just the
            total above.
          </p>
        </div>
      ) : days.length === 0 ? (
        <div className="lux-card flex flex-col items-center gap-3 px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-gold">
            <Receipt className="size-5" />
          </span>
          <p className="font-serif text-2xl text-foreground">Nothing here yet</p>
          <p className="max-w-xs text-sm text-muted-foreground">
            No expenses recorded this month.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {days.map((day) => {
            const dayExpenses = monthExpenses.filter((e) => e.expense_date === day);
            const dayTotalPaise = dayExpenses.reduce((sum, e) => sum + e.amount_paise, 0);

            return (
              <section key={day} className="lux-card px-6 py-5 sm:px-7">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="eyebrow">{formatDayLabel(day)}</p>
                  <p className="font-serif text-xl tabular-nums text-foreground">
                    {formatPaise(dayTotalPaise)}
                  </p>
                </div>
                <div className="gold-rule mt-4 opacity-60" />
                <ul className="mt-2 divide-y divide-border/60">
                  {dayExpenses.map((expense) => (
                    <li key={expense.id} className="flex items-center justify-between gap-4 py-3">
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gold-pale bg-gold-pale/40 font-serif text-[13px] text-gold">
                          {(expense.description?.trim()?.[0] ?? "₹").toUpperCase()}
                        </span>
                        <span className="truncate text-[15px] text-foreground">
                          {expense.description || "—"}
                        </span>
                      </span>
                      <span className="shrink-0 tabular-nums text-muted-foreground">
                        {formatPaise(expense.amount_paise)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
