"use client";

import { useEffect, useState } from "react";

import {
  getAccounts,
  type TradingAccount,
} from "@/lib/api/accounts";

import { getAccessToken } from "@/lib/auth/token";

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAccounts() {
    const token = getAccessToken();

    if (!token) {
      setError("You are not authenticated.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await getAccounts(token);

      setAccounts(result);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load trading accounts.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAccounts();
  }, []);

  return (
    <main className="space-y-6">
      {/* =====================================================
          HEADER
          ===================================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Trading Accounts
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your personal, broker, and prop-firm trading accounts.
          </p>
        </div>

        <button
          type="button"
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-primary-light"
          onClick={() => {
            alert(
              "Account creation form will be added here.",
            );
          }}
        >
          + Add Account
        </button>
      </div>

      {/* =====================================================
          ERROR
          ===================================================== */}

      {error ? (
        <div className="rounded-xl border border-loss/30 bg-loss/10 p-4">
          <p className="text-sm text-loss">
            {error}
          </p>
        </div>
      ) : null}

      {/* =====================================================
          LOADING
          ===================================================== */}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
      ) : accounts.length === 0 ? (
        /* ===================================================
           EMPTY STATE
           =================================================== */

        <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-surface-elevated text-muted-foreground">
            $
          </div>

          <h2 className="mt-4 text-lg font-semibold text-foreground">
            No trading accounts yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Add your first trading account to start tracking
            trades and performance.
          </p>

          <button
            type="button"
            className="mt-6 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-primary-light"
            onClick={() => {
              alert(
                "Account creation form will be added here.",
              );
            }}
          >
            Add your first account
          </button>
        </div>
      ) : (
        /* ===================================================
           ACCOUNT CARDS
           =================================================== */

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
            />
          ))}
        </div>
      )}
    </main>
  );
}

/* =========================================================
   ACCOUNT CARD
   ========================================================= */

function AccountCard({
  account,
}: {
  account: TradingAccount;
}) {
  const accountTypeLabel =
    account.accountType === "PERSONAL"
      ? "Personal"
      : account.accountType === "BROKER"
        ? "Broker"
        : "Prop Firm";

  const initialBalance = Number(
    account.initialBalance,
  );

  const accountSize =
    account.accountSize !== null &&
    account.accountSize !== undefined
      ? Number(account.accountSize)
      : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      {/* Header */}

      <div className="flex items-start justify-between border-b border-border px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate font-semibold text-foreground">
            {account.name}
          </h2>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-border bg-surface-elevated px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              {accountTypeLabel}
            </span>

            <span className="rounded-full border border-border bg-surface-elevated px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              {account.currency}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="rounded-lg border border-border px-2.5 py-1.5 text-xs text-muted-foreground transition hover:bg-surface-elevated hover:text-foreground"
          onClick={() => {
            alert(
              `Edit account: ${account.name}`,
            );
          }}
        >
          Edit
        </button>
      </div>

      {/* Account information */}

      <div className="grid grid-cols-2 gap-3 p-5">
        <div className="rounded-xl border border-border bg-surface-elevated p-4">
          <p className="text-xs text-muted-foreground">
            Initial Balance
          </p>

          <p className="mt-1 text-lg font-semibold text-foreground">
            {formatMoney(
              initialBalance,
              account.currency,
            )}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface-elevated p-4">
          <p className="text-xs text-muted-foreground">
            Account Size
          </p>

          <p className="mt-1 text-lg font-semibold text-foreground">
            {accountSize !== null
              ? formatMoney(
                  accountSize,
                  account.currency,
                )
              : "—"}
          </p>
        </div>
      </div>

      {/* Footer */}

      <div className="flex items-center justify-between border-t border-border px-5 py-3">
        <span className="text-xs text-muted-foreground">
          Account
        </span>

        <button
          type="button"
          className="text-xs font-medium text-primary-light hover:underline"
          onClick={() => {
            alert(
              `Open account: ${account.name}`,
            );
          }}
        >
          View details →
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   MONEY FORMAT
   ========================================================= */

function formatMoney(
  value: number,
  currency: string,
) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}