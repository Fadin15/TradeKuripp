"use client";

import { useEffect, useState } from "react";

import {
  getAccounts,
  type TradingAccount,
} from "@/lib/api/accounts";

import {
  getSetups,
  type Setup,
} from "@/lib/api/setups";

import {
  getSessions,
  type Session,
} from "@/lib/api/sessions";

import { getAccessToken } from "@/lib/auth/token";

import type { AnalyticsFilters } from "@/lib/api/analytics";

interface Props {
  filters: AnalyticsFilters;
  onChange: (filters: AnalyticsFilters) => void;
}

export default function AnalyticsFilters({
  filters,
  onChange,
}: Props) {
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [setups, setSetups] = useState<Setup[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    async function loadOptions() {
      const token = getAccessToken();

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const [
          accountsData,
          setupsData,
          sessionsData,
        ] = await Promise.all([
          getAccounts(token),
          getSetups(token),
          getSessions(token),
        ]);

        setAccounts(accountsData);
        setSetups(setupsData);
        setSessions(sessionsData);
      } catch (error) {
        console.error(
          "Failed to load analytics filter options:",
          error,
        );
      } finally {
        setLoading(false);
      }
    }

    loadOptions();
  }, []);

  function updateFilter<K extends keyof AnalyticsFilters>(
    key: K,
    value: AnalyticsFilters[K],
  ) {
    onChange({
      ...filters,
      [key]: value || undefined,
    });
  }

  function clearFilters() {
    onChange({});
  }

  const activeFilterCount = Object.values(filters).filter(
    Boolean,
  ).length;

  const hasFilters = activeFilterCount > 0;

  return (
    <div className="relative">
      {/* =====================================================
          FILTER BUTTON
          ===================================================== */}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
          hasFilters
            ? "border-primary bg-primary/10 text-primary-light"
            : "border-border bg-surface text-muted-foreground hover:bg-surface-elevated hover:text-foreground"
        }`}
      >
        <FilterIcon />

        <span>Filters</span>

        {hasFilters ? (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-white">
            {activeFilterCount}
          </span>
        ) : null}

        <ChevronIcon open={open} />
      </button>

      {/* =====================================================
          FILTER DROPDOWN
          ===================================================== */}

      {open ? (
        <div
          role="dialog"
          aria-label="Analytics filters"
          className="absolute right-0 top-full z-[100] mt-2 w-[min(760px,calc(100vw-2rem))] rounded-xl border border-border bg-surface p-5 shadow-2xl"
        >
          {/* Header */}

          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-foreground">
                Filters
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Filter your trading performance.
              </p>
            </div>

            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground transition hover:bg-surface-elevated hover:text-foreground"
              >
                Clear filters
              </button>
            ) : null}
          </div>

          {/* Filter fields */}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Account */}

            <FilterField label="Account">
              <select
                value={filters.accountId ?? ""}
                onChange={(event) =>
                  updateFilter(
                    "accountId",
                    event.target.value,
                  )
                }
                disabled={loading}
                className="filter-select"
              >
                <option value="">
                  All Accounts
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

            {/* Setup */}

            <FilterField label="Setup">
              <select
                value={filters.setupId ?? ""}
                onChange={(event) =>
                  updateFilter(
                    "setupId",
                    event.target.value,
                  )
                }
                disabled={loading}
                className="filter-select"
              >
                <option value="">
                  All Setups
                </option>

                {setups.map((setup) => (
                  <option
                    key={setup.id}
                    value={setup.id}
                  >
                    {setup.name}
                  </option>
                ))}
              </select>
            </FilterField>

            {/* Session */}

            <FilterField label="Session">
              <select
                value={filters.sessionId ?? ""}
                onChange={(event) =>
                  updateFilter(
                    "sessionId",
                    event.target.value,
                  )
                }
                disabled={loading}
                className="filter-select"
              >
                <option value="">
                  All Sessions
                </option>

                {sessions.map((session) => (
                  <option
                    key={session.id}
                    value={session.id}
                  >
                    {session.name}
                  </option>
                ))}
              </select>
            </FilterField>

            {/* Symbol */}

            <FilterField label="Symbol">
              <input
                type="text"
                value={filters.symbol ?? ""}
                onChange={(event) =>
                  updateFilter(
                    "symbol",
                    event.target.value,
                  )
                }
                placeholder="e.g. NQ"
                className="filter-input"
              />
            </FilterField>

            {/* Direction */}

            <FilterField label="Direction">
              <select
                value={filters.direction ?? ""}
                onChange={(event) =>
                  updateFilter(
                    "direction",
                    event.target.value as AnalyticsFilters["direction"],
                  )
                }
                className="filter-select"
              >
                <option value="">
                  All Directions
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
                  updateFilter(
                    "outcome",
                    event.target.value as AnalyticsFilters["outcome"],
                  )
                }
                className="filter-select"
              >
                <option value="">
                  All Outcomes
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
                  updateFilter(
                    "startDate",
                    event.target.value,
                  )
                }
                className="filter-input"
              />
            </FilterField>

            {/* To */}

            <FilterField label="To">
              <input
                type="date"
                value={filters.endDate ?? ""}
                onChange={(event) =>
                  updateFilter(
                    "endDate",
                    event.target.value,
                  )
                }
                className="filter-input"
              />
            </FilterField>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================
   FILTER FIELD
   ============================================================ */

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

/* ============================================================
   FILTER ICON
   ============================================================ */

function FilterIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 5h16" />
      <path d="M7 12h10" />
      <path d="M10 19h4" />
    </svg>
  );
}

/* ============================================================
   CHEVRON
   ============================================================ */

function ChevronIcon({
  open,
}: {
  open: boolean;
}) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform ${
        open ? "rotate-180" : ""
      }`}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}