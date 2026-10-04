"use client";

import { FormEvent, useState } from "react";

import {
  closeTrade,
  type Trade,
} from "@/lib/api/trades";

import { getAccessToken } from "@/lib/auth/token";

interface CloseTradeFormProps {
  trade: Trade;
  onSuccess: (trade: Trade) => void;
  onCancel: () => void;
}

export default function CloseTradeForm({
  trade,
  onSuccess,
  onCancel,
}: CloseTradeFormProps) {
  const [exitPrice, setExitPrice] = useState("");
  const [fees, setFees] = useState("0");
  const [exitTime, setExitTime] = useState(
    getCurrentDateTimeLocal(),
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function validate() {
    if (!exitPrice.trim()) {
      return "Exit price is required.";
    }

    if (!isNumber(exitPrice)) {
      return "Exit price must be a valid number.";
    }

    if (Number(exitPrice) <= 0) {
      return "Exit price must be greater than zero.";
    }

    if (!exitTime) {
      return "Exit time is required.";
    }

    const parsedExit = new Date(exitTime);
    const entry = new Date(trade.entryTime);

    if (parsedExit <= entry) {
      return "Exit time must be after entry time.";
    }

    if (fees && !isNumber(fees)) {
      return "Fees must be a valid number.";
    }

    if (fees && Number(fees) < 0) {
      return "Fees cannot be negative.";
    }

    return null;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    const token = getAccessToken();

    if (!token) {
      setError("You are not authenticated.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await closeTrade(
        token,
        trade.id,
        {
          exitPrice: exitPrice.trim(),
          exitTime: new Date(
            exitTime,
          ).toISOString(),
          ...(fees.trim()
            ? { fees: fees.trim() }
            : {}),
        },
      );

      onSuccess(result);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to close trade.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-border bg-surface">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-semibold">
          Close Trade
        </h2>

        <p className="mt-1 text-xs text-muted-foreground">
          {trade.direction} · {trade.symbol} ·{" "}
          {trade.account.name}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 p-5"
      >
        {error ? (
          <div className="rounded-lg border border-loss/30 bg-loss/10 px-4 py-3">
            <p className="text-sm text-loss">
              {error}
            </p>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Entry price">
            <div className="rounded-lg border border-border bg-surface-elevated px-3 py-2.5 text-sm">
              {trade.entryPrice}
            </div>
          </Field>

          <Field label="Quantity">
            <div className="rounded-lg border border-border bg-surface-elevated px-3 py-2.5 text-sm">
              {trade.quantity}
            </div>
          </Field>
        </div>

        <Field label="Exit price">
          <input
            value={exitPrice}
            onChange={(event) =>
              setExitPrice(event.target.value)
            }
            inputMode="decimal"
            placeholder="25100"
            className={inputClass}
            autoFocus
          />
        </Field>

        <Field label="Exit time">
          <input
            type="datetime-local"
            value={exitTime}
            onChange={(event) =>
              setExitTime(event.target.value)
            }
            className={inputClass}
          />
        </Field>

        <Field label="Fees">
          <input
            value={fees}
            onChange={(event) =>
              setFees(event.target.value)
            }
            inputMode="decimal"
            placeholder="0"
            className={inputClass}
          />
        </Field>

        <div className="rounded-lg border border-border bg-surface-elevated px-4 py-3">
          <p className="text-xs text-muted-foreground">
            P&L calculation
          </p>

          <p className="mt-1 text-sm">
            TradeKuripp will calculate P&L, risk,
            R-multiple, and outcome automatically.
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t border-border pt-5">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-border px-4 py-2.5 text-sm transition hover:bg-surface-elevated disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Closing..."
              : "Close Trade"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

function isNumber(value: string) {
  const number = Number(value);

  return (
    value.trim() !== "" &&
    Number.isFinite(number)
  );
}

function getCurrentDateTimeLocal() {
  const now = new Date();

  const offset =
    now.getTimezoneOffset() * 60000;

  return new Date(
    now.getTime() - offset,
  )
    .toISOString()
    .slice(0, 16);
}

const inputClass =
  "w-full rounded-lg border border-border bg-surface-elevated px-3 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary";