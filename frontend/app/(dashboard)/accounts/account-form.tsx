"use client";

import { FormEvent, useEffect, useState } from "react";

import {
  createAccount,
  type AccountType,
  type CreateAccountRequest,
  type TradingAccount,
  updateAccount,
} from "@/lib/api/accounts";

import { getAccessToken } from "@/lib/auth/token";

interface AccountFormProps {
  account?: TradingAccount | null;
  onSuccess: (account: TradingAccount) => void;
  onCancel: () => void;
}

const accountTypes: AccountType[] = [
  "PERSONAL",
  "BROKER",
  "PROP",
];

const currencies = [
  "USD",
  "EUR",
  "GBP",
  "INR",
  "AED",
  "CAD",
  "AUD",
  "JPY",
];

export default function AccountForm({
  account,
  onSuccess,
  onCancel,
}: AccountFormProps) {
  const isEditing = Boolean(account);

  const [name, setName] = useState(account?.name ?? "");
  const [accountType, setAccountType] = useState<AccountType>(
    account?.accountType ?? "PERSONAL",
  );
  const [currency, setCurrency] = useState(
    account?.currency ?? "USD",
  );
  const [initialBalance, setInitialBalance] = useState(
    account?.initialBalance ?? "",
  );
  const [accountSize, setAccountSize] = useState(
    account?.accountSize ?? "",
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setName(account?.name ?? "");
    setAccountType(account?.accountType ?? "PERSONAL");
    setCurrency(account?.currency ?? "USD");
    setInitialBalance(account?.initialBalance ?? "");
    setAccountSize(account?.accountSize ?? "");
    setError("");
  }, [account]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    const trimmedName = name.trim();
    const trimmedInitialBalance = initialBalance.trim();
    const trimmedAccountSize = accountSize.trim();

    if (!trimmedName) {
      setError("Account name is required.");
      return;
    }

    if (trimmedName.length > 100) {
      setError("Account name must be 100 characters or fewer.");
      return;
    }

    if (!trimmedInitialBalance) {
      setError("Initial balance is required.");
      return;
    }

    if (!/^-?\d+(\.\d+)?$/.test(trimmedInitialBalance)) {
      setError("Initial balance must be a valid number.");
      return;
    }

    if (
      trimmedAccountSize &&
      !/^-?\d+(\.\d+)?$/.test(trimmedAccountSize)
    ) {
      setError("Account size must be a valid number.");
      return;
    }

    if (!currency.trim()) {
      setError("Currency is required.");
      return;
    }

    const token = getAccessToken();

    if (!token) {
      setError("You are not authenticated.");
      return;
    }

    try {
      setSubmitting(true);

      if (isEditing && account) {
        const payload = {
          name: trimmedName,
          accountType,
          currency: currency.trim().toUpperCase(),
          ...(trimmedAccountSize
            ? { accountSize: trimmedAccountSize }
            : {}),
        };

        const updated = await updateAccount(
          token,
          account.id,
          payload,
        );

        onSuccess(updated);
      } else {
        const payload: CreateAccountRequest = {
          name: trimmedName,
          accountType,
          currency: currency.trim().toUpperCase(),
          initialBalance: trimmedInitialBalance,
          ...(trimmedAccountSize
            ? { accountSize: trimmedAccountSize }
            : {}),
        };

        const created = await createAccount(
          token,
          payload,
        );

        onSuccess(created);
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to save account.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-border bg-surface">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-semibold">
          {isEditing
            ? "Edit Trading Account"
            : "Create Trading Account"}
        </h2>

        <p className="mt-1 text-xs text-muted-foreground">
          {isEditing
            ? "Update your account details."
            : "Add a trading account to your journal."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 p-5"
      >
        {error ? (
          <div className="rounded-lg border border-loss/30 bg-loss/10 px-4 py-3">
            <p className="text-sm text-loss">{error}</p>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="account-name"
            className="mb-1.5 block text-sm font-medium"
          >
            Account name
          </label>

          <input
            id="account-name"
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
            maxLength={100}
            placeholder="Main NQ Account"
            className="w-full rounded-lg border border-border bg-surface-elevated px-3 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary"
          />

          <p className="mt-1 text-xs text-muted-foreground">
            {name.length}/100 characters
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="account-type"
              className="mb-1.5 block text-sm font-medium"
            >
              Account type
            </label>

            <select
              id="account-type"
              value={accountType}
              onChange={(event) =>
                setAccountType(
                  event.target.value as AccountType,
                )
              }
              className="w-full rounded-lg border border-border bg-surface-elevated px-3 py-2.5 text-sm outline-none focus:border-primary"
            >
              {accountTypes.map((type) => (
                <option key={type} value={type}>
                  {formatAccountType(type)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="currency"
              className="mb-1.5 block text-sm font-medium"
            >
              Currency
            </label>

            <select
              id="currency"
              value={currency}
              onChange={(event) =>
                setCurrency(event.target.value)
              }
              className="w-full rounded-lg border border-border bg-surface-elevated px-3 py-2.5 text-sm outline-none focus:border-primary"
            >
              {currencies.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!isEditing ? (
          <div>
            <label
              htmlFor="initial-balance"
              className="mb-1.5 block text-sm font-medium"
            >
              Initial balance
            </label>

            <input
              id="initial-balance"
              value={initialBalance}
              onChange={(event) =>
                setInitialBalance(event.target.value)
              }
              inputMode="decimal"
              placeholder="10000"
              className="w-full rounded-lg border border-border bg-surface-elevated px-3 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary"
            />

            <p className="mt-1 text-xs text-muted-foreground">
              Starting balance of this account.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-surface-elevated px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Initial balance
            </p>

            <p className="mt-1 text-sm font-medium">
              {formatCurrency(
                account?.initialBalance ?? "0",
                account?.currency ?? currency,
              )}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Initial balance is not changed when editing
              an account.
            </p>
          </div>
        )}

        <div>
          <label
            htmlFor="account-size"
            className="mb-1.5 block text-sm font-medium"
          >
            Account size
            <span className="ml-1 text-xs text-muted-foreground">
              optional
            </span>
          </label>

          <input
            id="account-size"
            value={accountSize}
            onChange={(event) =>
              setAccountSize(event.target.value)
            }
            inputMode="decimal"
            placeholder="50000"
            className="w-full rounded-lg border border-border bg-surface-elevated px-3 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary"
          />

          <p className="mt-1 text-xs text-muted-foreground">
            Useful for prop accounts or accounts with a
            defined account size.
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t border-border pt-5">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-border px-4 py-2.5 text-sm transition hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Account"}
          </button>
        </div>
      </form>
    </div>
  );
}

function formatAccountType(type: AccountType) {
  switch (type) {
    case "PERSONAL":
      return "Personal";

    case "BROKER":
      return "Broker";

    case "PROP":
      return "Prop Firm";

    default:
      return type;
  }
}

function formatCurrency(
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