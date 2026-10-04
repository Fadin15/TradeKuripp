"use client";

import { useState } from "react";

import {
  deleteTrade,
  type Trade,
} from "@/lib/api/trades";

import { getAccessToken } from "@/lib/auth/token";

import CloseTradeForm from "./close-trade-form";

interface TradeDetailsProps {
  trade: Trade;
  onClose: () => void;
  onChanged: (trade: Trade) => void;
  onDeleted: () => void;
}

export default function TradeDetails({
  trade,
  onClose,
  onChanged,
  onDeleted,
}: TradeDetailsProps) {
  const [showCloseForm, setShowCloseForm] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [error, setError] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      "Delete this trade permanently?",
    );

    if (!confirmed) {
      return;
    }

    const token = getAccessToken();

    if (!token) {
      setError("You are not authenticated.");
      return;
    }

    try {
      setDeleting(true);
      setError("");

      await deleteTrade(token, trade.id);

      onDeleted();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to delete trade.",
      );
    } finally {
      setDeleting(false);
    }
  }

  if (showCloseForm) {
    return (
      <CloseTradeForm
        trade={trade}
        onCancel={() => setShowCloseForm(false)}
        onSuccess={(updatedTrade) => {
          setShowCloseForm(false);
          onChanged(updatedTrade);
        }}
      />
    );
  }

  return (
    <div className="rounded-xl border border-border bg-surface">
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold">
              {trade.symbol}
            </h2>

            <DirectionBadge
              direction={trade.direction}
            />

            <StatusBadge
              status={trade.status}
            />
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            {trade.account.name}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-surface-elevated"
        >
          Close
        </button>
      </div>

      <div className="space-y-6 p-5">
        {error ? (
          <div className="rounded-lg border border-loss/30 bg-loss/10 px-4 py-3">
            <p className="text-sm text-loss">
              {error}
            </p>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Metric
            label="P&L"
            value={
              trade.pnl !== null
                ? formatMoney(
                    trade.pnl,
                    trade.account.currency,
                  )
                : "Open"
            }
            emphasis={
              trade.pnl !== null
                ? Number(trade.pnl) >= 0
                  ? "profit"
                  : "loss"
                : undefined
            }
          />

          <Metric
            label="R-Multiple"
            value={
              trade.rMultiple !== null
                ? `${Number(trade.rMultiple).toFixed(2)}R`
                : "—"
            }
          />

          <Metric
            label="Risk"
            value={
              trade.riskAmount !== null
                ? formatMoney(
                    trade.riskAmount,
                    trade.account.currency,
                  )
                : "—"
            }
          />

          <Metric
            label="Outcome"
            value={
              trade.outcome
                ? formatOutcome(trade.outcome)
                : "Open"
            }
          />
        </div>

        <section>
          <SectionTitle title="Position" />

          <div className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-4">
            <Info
              label="Entry price"
              value={trade.entryPrice}
            />

            <Info
              label="Exit price"
              value={trade.exitPrice ?? "—"}
            />

            <Info
              label="Quantity"
              value={trade.quantity}
            />

            <Info
              label="Multiplier"
              value={trade.contractMultiplier}
            />

            <Info
              label="Stop loss"
              value={trade.stopLoss ?? "—"}
            />

            <Info
              label="Take profit"
              value={trade.takeProfit ?? "—"}
            />

            <Info
              label="Fees"
              value={
                trade.fees !== null
                  ? formatMoney(
                      trade.fees,
                      trade.account.currency,
                    )
                  : "—"
              }
            />

            <Info
              label="Import source"
              value={trade.importSource}
            />
          </div>
        </section>

        <section>
          <SectionTitle title="Timing" />

          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Info
              label="Entry"
              value={formatDate(trade.entryTime)}
            />

            <Info
              label="Exit"
              value={
                trade.exitTime
                  ? formatDate(trade.exitTime)
                  : "Trade still open"
              }
            />
          </div>
        </section>

        <section>
          <SectionTitle title="Journal context" />

          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
            <Info
              label="Setup"
              value={
                trade.setup?.name ?? "No setup"
              }
            />

            <Info
              label="Session"
              value={
                trade.session?.name ??
                "No session"
              }
            />

            <Info
              label="Psychology"
              value={
                trade.psychology?.name ??
                "No psychology"
              }
            />
          </div>
        </section>

        {trade.notes ? (
          <section>
            <SectionTitle title="Notes" />

            <div className="mt-3 rounded-lg border border-border bg-surface-elevated p-4">
              <p className="whitespace-pre-wrap text-sm text-muted">
                {trade.notes}
              </p>
            </div>
          </section>
        ) : null}

        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
          {trade.status === "OPEN" ? (
            <button
              type="button"
              onClick={() =>
                setShowCloseForm(true)
              }
              className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-light"
            >
              Close Trade
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg border border-loss/30 px-4 py-2.5 text-sm text-loss transition hover:bg-loss/10 disabled:opacity-50"
          >
            {deleting
              ? "Deleting..."
              : "Delete Trade"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  emphasis,
}: {
  label: string;
  value: string;
  emphasis?: "profit" | "loss";
}) {
  return (
    <div className="rounded-lg border border-border bg-surface-elevated p-4">
      <p className="text-xs text-muted-foreground">
        {label}
      </p>

      <p
        className={`mt-2 text-lg font-semibold ${
          emphasis === "profit"
            ? "text-profit"
            : emphasis === "loss"
              ? "text-loss"
              : "text-foreground"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 text-sm font-medium">
        {value}
      </p>
    </div>
  );
}

function SectionTitle({
  title,
}: {
  title: string;
}) {
  return (
    <h3 className="text-sm font-semibold">
      {title}
    </h3>
  );
}

function DirectionBadge({
  direction,
}: {
  direction: "LONG" | "SHORT";
}) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
        direction === "LONG"
          ? "bg-profit/10 text-profit"
          : "bg-loss/10 text-loss"
      }`}
    >
      {direction}
    </span>
  );
}

function StatusBadge({
  status,
}: {
  status: "OPEN" | "CLOSED";
}) {
  return (
    <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary-light">
      {status}
    </span>
  );
}

function formatOutcome(
  outcome: "WIN" | "LOSS" | "BREAKEVEN",
) {
  switch (outcome) {
    case "WIN":
      return "Win";
    case "LOSS":
      return "Loss";
    case "BREAKEVEN":
      return "Breakeven";
  }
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