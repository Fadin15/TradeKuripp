"use client";

import { useEffect, useState } from "react";

import {
  getTrade,
  getTrades,
  type Trade,
  type TradeDirection,
  type TradeFilters,
  type TradeOutcome,
} from "@/lib/api/trades";

import {
  getAccounts,
  type TradingAccount,
} from "@/lib/api/accounts";

import { getAccessToken } from "@/lib/auth/token";

import TradeForm from "./trade-form";
import TradeDetails from "./trade-details";

export default function TradesPage() {
  const [trades, setTrades] = useState<Trade[]>([]);

  const [accounts, setAccounts] = useState<
    TradingAccount[]
  >([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [showCreate, setShowCreate] =
    useState(false);

  const [selectedTrade, setSelectedTrade] =
    useState<Trade | null>(null);

  const [filters, setFilters] =
    useState<TradeFilters>({
      page: 1,
      limit: 10,
    });

  const [meta, setMeta] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    loadAccounts();
  }, []);

  useEffect(() => {
    loadTrades();
  }, [filters]);

  async function loadAccounts() {
    const token = getAccessToken();

    if (!token) {
      return;
    }

    try {
      const result = await getAccounts(token);

      setAccounts(result);
    } catch {
      // Trades loading will surface authentication/API errors.
    }
  }

  async function loadTrades() {
    const token = getAccessToken();

    if (!token) {
      setError("You are not authenticated.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await getTrades(
        token,
        filters,
      );

      setTrades(result.data);
      setMeta(result.meta);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load trades.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectTrade(
    tradeId: string,
  ) {
    const token = getAccessToken();

    if (!token) {
      setError("You are not authenticated.");
      return;
    }

    try {
      setError("");

      const trade = await getTrade(
        token,
        tradeId,
      );

      setSelectedTrade(trade);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load trade.",
      );
    }
  }

  /*
   * IMPORTANT:
   *
   * The create endpoint may return the newly created
   * trade without all of its related objects.
   *
   * TradeDetails expects things like:
   *
   * trade.account.name
   * trade.setup.name
   * trade.session.name
   * trade.psychology.name
   *
   * So after creating the trade, fetch it again using
   * GET /trades/:id before displaying the details.
   */
  async function handleCreated(
    trade: Trade,
  ) {
    setShowCreate(false);

    const token = getAccessToken();

    if (!token) {
      setError("You are not authenticated.");
      return;
    }

    try {
      setError("");

      const fullTrade = await getTrade(
        token,
        trade.id,
      );

      setSelectedTrade(fullTrade);

      await loadTrades();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Trade was created, but failed to load its details.",
      );
    }
  }

async function handleChanged(trade: Trade) {
  const token = getAccessToken();

  if (!token) {
    setError("You are not authenticated.");
    return;
  }

  try {
    setError("");

    const fullTrade = await getTrade(
      token,
      trade.id,
    );

    setSelectedTrade(fullTrade);

    setTrades((current) =>
      current.map((item) =>
        item.id === fullTrade.id
          ? fullTrade
          : item,
      ),
    );
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : "Trade was updated, but failed to reload its details.",
    );
  }
}

  function handleDeleted() {
    setSelectedTrade(null);

    loadTrades();
  }

  function clearFilters() {
    setFilters({
      page: 1,
      limit: 10,
    });
  }

  const hasFilters =
    Boolean(filters.accountId) ||
    Boolean(filters.symbol) ||
    Boolean(filters.direction) ||
    Boolean(filters.outcome) ||
    Boolean(filters.setupId) ||
    Boolean(filters.sessionId) ||
    Boolean(filters.startDate) ||
    Boolean(filters.endDate);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Trades
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Record, review, and manage your trades.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedTrade(null);
            setShowCreate(true);
          }}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-light"
        >
          + Record Trade
        </button>
      </div>

      {/* Error */}
      {error ? (
        <div className="rounded-xl border border-loss/30 bg-loss/10 p-4">
          <p className="text-sm text-loss">
            {error}
          </p>
        </div>
      ) : null}

      {/* Create trade */}
      {showCreate ? (
        <TradeForm
          onCancel={() => setShowCreate(false)}
          onSuccess={handleCreated}
        />
      ) : null}

      {/* Selected trade */}
      {selectedTrade ? (
        <TradeDetails
          trade={selectedTrade}
          onClose={() =>
            setSelectedTrade(null)
          }
          onChanged={handleChanged}
          onDeleted={handleDeleted}
        />
      ) : null}

      {/* Filters */}
      <TradeFiltersPanel
        filters={filters}
        accounts={accounts}
        hasFilters={hasFilters}
        onChange={(next) =>
          setFilters({
            ...next,
            page: 1,
            limit: filters.limit ?? 10,
          })
        }
        onClear={clearFilters}
      />

      {/* Trade history */}
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="font-semibold">
              Trade History
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              {meta.total} total trade
              {meta.total === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {loading ? (
          <TradeTableSkeleton />
        ) : trades.length === 0 ? (
          <EmptyTrades
            onCreate={() => {
              setShowCreate(true);
              setSelectedTrade(null);
            }}
          />
        ) : (
          <>
            <TradeTable
              trades={trades}
              onSelect={handleSelectTrade}
            />

            <Pagination
              meta={meta}
              onPageChange={(page) =>
                setFilters((current) => ({
                  ...current,
                  page: Math.max(1, page),
                }))
              }
            />
          </>
        )}
      </div>
    </div>
  );
}

function TradeFiltersPanel({
  filters,
  accounts,
  hasFilters,
  onChange,
  onClear,
}: {
  filters: TradeFilters;
  accounts: TradingAccount[];
  hasFilters: boolean;
  onChange: (
    filters: TradeFilters,
  ) => void;
  onClear: () => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-semibold">
            Filters
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Narrow down your trade history.
          </p>
        </div>

        {hasFilters ? (
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-primary-light hover:underline"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Account */}
        <FilterField label="Account">
          <select
            value={filters.accountId ?? ""}
            onChange={(event) =>
              onChange({
                ...filters,
                accountId:
                  event.target.value ||
                  undefined,
              })
            }
            className={inputClass}
          >
            <option value="">
              All accounts
            </option>

            {accounts.map((account) => (
              <option
                key={account.id}
                value={account.id}
              >
                {account.name}
              </option>
            ))}
          </select>
        </FilterField>

        {/* Symbol */}
        <FilterField label="Symbol">
          <input
            value={filters.symbol ?? ""}
            onChange={(event) =>
              onChange({
                ...filters,
                symbol:
                  event.target.value ||
                  undefined,
              })
            }
            placeholder="NQ"
            className={inputClass}
          />
        </FilterField>

        {/* Direction */}
        <FilterField label="Direction">
          <select
            value={filters.direction ?? ""}
            onChange={(event) =>
              onChange({
                ...filters,
                direction:
                  (event.target.value ||
                    undefined) as
                    | TradeDirection
                    | undefined,
              })
            }
            className={inputClass}
          >
            <option value="">
              All directions
            </option>

            <option value="LONG">
              Long
            </option>

            <option value="SHORT">
              Short
            </option>
          </select>
        </FilterField>

        {/* Outcome */}
        <FilterField label="Outcome">
          <select
            value={filters.outcome ?? ""}
            onChange={(event) =>
              onChange({
                ...filters,
                outcome:
                  (event.target.value ||
                    undefined) as
                    | TradeOutcome
                    | undefined,
              })
            }
            className={inputClass}
          >
            <option value="">
              All outcomes
            </option>

            <option value="WIN">
              Win
            </option>

            <option value="LOSS">
              Loss
            </option>

            <option value="BREAKEVEN">
              Breakeven
            </option>
          </select>
        </FilterField>

        {/* From */}
        <FilterField label="From">
          <input
            type="date"
            value={filters.startDate ?? ""}
            onChange={(event) =>
              onChange({
                ...filters,
                startDate:
                  event.target.value ||
                  undefined,
              })
            }
            className={inputClass}
          />
        </FilterField>

        {/* To */}
        <FilterField label="To">
          <input
            type="date"
            value={filters.endDate ?? ""}
            onChange={(event) =>
              onChange({
                ...filters,
                endDate:
                  event.target.value ||
                  undefined,
              })
            }
            className={inputClass}
          />
        </FilterField>
      </div>
    </div>
  );
}

function TradeTable({
  trades,
  onSelect,
}: {
  trades: Trade[];
  onSelect: (
    tradeId: string,
  ) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th className="px-5 py-3 font-medium">
              Trade
            </th>

            <th className="px-5 py-3 font-medium">
              Account
            </th>

            <th className="px-5 py-3 font-medium">
              Entry
            </th>

            <th className="px-5 py-3 font-medium">
              Exit
            </th>

            <th className="px-5 py-3 font-medium">
              Outcome
            </th>

            <th className="px-5 py-3 font-medium">
              R
            </th>

            <th className="px-5 py-3 text-right font-medium">
              P&L
            </th>
          </tr>
        </thead>

        <tbody>
          {trades.map((trade) => (
            <tr
              key={trade.id}
              onClick={() =>
                onSelect(trade.id)
              }
              className="cursor-pointer border-b border-border last:border-0 hover:bg-surface-elevated"
            >
              {/* Trade */}
              <td className="px-5 py-4">
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {trade.symbol}
                  </span>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      trade.direction ===
                      "LONG"
                        ? "bg-profit/10 text-profit"
                        : "bg-loss/10 text-loss"
                    }`}
                  >
                    {trade.direction}
                  </span>

                  {trade.status ===
                  "OPEN" ? (
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] text-primary-light">
                      OPEN
                    </span>
                  ) : null}
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDate(
                    trade.entryTime,
                  )}
                </p>
              </td>

              {/* Account */}
              <td className="px-5 py-4">
                <span className="text-muted">
                  {trade.account?.name ??
                    "Unknown account"}
                </span>
              </td>

              {/* Entry */}
              <td className="px-5 py-4 font-medium">
                {trade.entryPrice}
              </td>

              {/* Exit */}
              <td className="px-5 py-4">
                {trade.exitPrice ?? "—"}
              </td>

              {/* Outcome */}
              <td className="px-5 py-4">
                <Outcome
                  outcome={trade.outcome}
                  status={trade.status}
                />
              </td>

              {/* R */}
              <td className="px-5 py-4">
                {trade.rMultiple !== null
                  ? `${Number(
                      trade.rMultiple,
                    ).toFixed(2)}R`
                  : "—"}
              </td>

              {/* P&L */}
              <td
                className={`px-5 py-4 text-right font-semibold ${
                  trade.pnl !== null
                    ? Number(trade.pnl) >= 0
                      ? "text-profit"
                      : "text-loss"
                    : "text-muted-foreground"
                }`}
              >
                {trade.pnl !== null
                  ? formatMoney(
                      trade.pnl,
                      trade.account
                        ?.currency ?? "USD",
                    )
                  : "Open"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Outcome({
  outcome,
  status,
}: {
  outcome: TradeOutcome | null;
  status: "OPEN" | "CLOSED";
}) {
  if (status === "OPEN") {
    return (
      <span className="text-primary-light">
        Open
      </span>
    );
  }

  if (outcome === "WIN") {
    return (
      <span className="text-profit">
        Win
      </span>
    );
  }

  if (outcome === "LOSS") {
    return (
      <span className="text-loss">
        Loss
      </span>
    );
  }

  return (
    <span className="text-muted">
      Breakeven
    </span>
  );
}

function Pagination({
  meta,
  onPageChange,
}: {
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  onPageChange: (
    page: number,
  ) => void;
}) {
  if (meta.totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex items-center justify-between border-t border-border px-5 py-4">
      <p className="text-xs text-muted-foreground">
        Page {meta.page} of{" "}
        {meta.totalPages}
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={meta.page <= 1}
          onClick={() =>
            onPageChange(
              Math.max(1, meta.page - 1),
            )
          }
          className="rounded-lg border border-border px-3 py-2 text-xs hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <button
          type="button"
          disabled={
            meta.page >= meta.totalPages
          }
          onClick={() =>
            onPageChange(
              Math.min(
                meta.totalPages,
                meta.page + 1,
              ),
            )
          }
          className="rounded-lg border border-border px-3 py-2 text-xs hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

function EmptyTrades({
  onCreate,
}: {
  onCreate: () => void;
}) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-2xl">
        📈
      </div>

      <h3 className="mt-4 font-semibold">
        No trades yet
      </h3>

      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        Start building your trading journal by
        recording your first trade.
      </p>

      <button
        type="button"
        onClick={onCreate}
        className="mt-5 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-light"
      >
        Record your first trade
      </button>
    </div>
  );
}

function TradeTableSkeleton() {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: 6 }).map(
        (_, index) => (
          <div
            key={index}
            className="h-14 animate-pulse rounded-lg bg-surface-elevated"
          />
        ),
      )}
    </div>
  );
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
        {label}
      </label>

      {children}
    </div>
  );
}

function formatMoney(
  value: string,
  currency: string,
) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return `${currency} ${value}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(number);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

const inputClass =
  "w-full rounded-lg border border-border bg-surface-elevated px-3 py-2.5 text-sm outline-none transition focus:border-primary";