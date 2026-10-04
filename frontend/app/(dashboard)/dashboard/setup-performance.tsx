"use client";

import { useEffect, useMemo, useState } from "react";

import {
  getSetupPerformance,
  type AnalyticsFilters,
  type SetupPerformance as SetupPerformanceData,
} from "@/lib/api/analytics";

import { getAccessToken } from "@/lib/auth/token";

interface Props {
  filters: AnalyticsFilters;
}

export default function SetupPerformance({
  filters,
}: Props) {
  const [data, setData] = useState<
    SetupPerformanceData[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSetupPerformance() {
      const token = getAccessToken();

      if (!token) {
        setError("You are not authenticated.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const result =
          await getSetupPerformance(
            token,
            filters,
          );

        setData(result);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load setup performance",
        );
      } finally {
        setLoading(false);
      }
    }

    loadSetupPerformance();
  }, [filters]);

  /*
   * Best-performing setups first.
   */
  const sortedData = useMemo(() => {
    return [...data].sort(
      (a, b) => b.netPnl - a.netPnl,
    );
  }, [data]);

  const maxAbsPnl = useMemo(() => {
    if (!sortedData.length) {
      return 1;
    }

    return Math.max(
      ...sortedData.map((item) =>
        Math.abs(item.netPnl),
      ),
      1,
    );
  }, [sortedData]);

  /* =========================
     Loading
  ========================= */

  if (loading) {
    return <SetupPerformanceSkeleton />;
  }

  /* =========================
     Error
  ========================= */

  if (error) {
    return (
      <div className="flex h-72 items-center justify-center">
        <p className="text-sm text-loss">
          {error}
        </p>
      </div>
    );
  }

  /* =========================
     Empty
  ========================= */

  if (sortedData.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          No setup data yet.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-72 flex-col">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Ranked by net P&L
        </p>

        <p className="text-xs text-muted-foreground">
          {sortedData.length}{" "}
          {sortedData.length === 1
            ? "setup"
            : "setups"}
        </p>
      </div>

      {/* Column Labels */}
      <div className="mb-2 grid grid-cols-[minmax(130px,1fr)_100px_52px_62px] gap-3 px-2 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        <span>Setup</span>
        <span>P&L</span>
        <span className="text-right">
          Trades
        </span>
        <span className="text-right">
          Win %
        </span>
      </div>

      {/* Setup List */}
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {sortedData.map((point) => (
          <SetupRow
            key={
              point.setupId ??
              point.setupName
            }
            point={point}
            maxAbsPnl={maxAbsPnl}
          />
        ))}
      </div>
    </div>
  );
}

/* =========================
   Setup Row
========================= */

function SetupRow({
  point,
  maxAbsPnl,
}: {
  point: SetupPerformanceData;
  maxAbsPnl: number;
}) {
  const positive = point.netPnl >= 0;

  const barWidth =
    Math.max(
      (Math.abs(point.netPnl) /
        maxAbsPnl) *
        100,
      point.netPnl === 0 ? 0 : 4,
    );

  const pnlClass = positive
    ? "text-profit"
    : "text-loss";

  return (
    <div className="group rounded-lg border border-border bg-surface-elevated/50 px-2.5 py-2.5 transition hover:border-primary/40 hover:bg-surface-elevated">
      <div className="grid grid-cols-[minmax(130px,1fr)_100px_52px_62px] items-center gap-3">
        {/* Setup */}
        <div className="min-w-0">
          <p
            className="truncate text-xs font-medium text-foreground"
            title={point.setupName}
          >
            {point.setupName}
          </p>

          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border">
            <div
              className={`h-full rounded-full transition-all ${
                positive
                  ? "bg-profit"
                  : "bg-loss"
              }`}
              style={{
                width: `${barWidth}%`,
              }}
            />
          </div>
        </div>

        {/* P&L */}
        <div>
          <p
            className={`text-xs font-semibold ${pnlClass}`}
          >
            {formatCurrency(
              point.netPnl,
            )}
          </p>

          <p className="mt-0.5 text-[10px] text-muted-foreground">
            {formatR(point.averageR)}
          </p>
        </div>

        {/* Trades */}
        <div className="text-right">
          <p className="text-xs font-medium text-foreground">
            {point.totalTrades}
          </p>
        </div>

        {/* Win Rate */}
        <div className="text-right">
          <p
            className={`text-xs font-medium ${
              point.winRate >= 50
                ? "text-profit"
                : "text-loss"
            }`}
          >
            {point.winRate.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================
   Skeleton
========================= */

function SetupPerformanceSkeleton() {
  return (
    <div className="h-72 space-y-3">
      <div className="flex justify-between">
        <div className="h-3 w-28 animate-pulse rounded bg-surface-elevated" />
        <div className="h-3 w-12 animate-pulse rounded bg-surface-elevated" />
      </div>

      <div className="grid grid-cols-[1fr_100px_52px_62px] gap-3 px-2">
        {Array.from({ length: 4 }).map(
          (_, index) => (
            <div
              key={index}
              className="h-2 animate-pulse rounded bg-surface-elevated"
            />
          ),
        )}
      </div>

      {Array.from({ length: 5 }).map(
        (_, index) => (
          <div
            key={index}
            className="h-12 animate-pulse rounded-lg border border-border bg-surface-elevated/50"
          />
        ),
      )}
    </div>
  );
}

/* =========================
   Formatters
========================= */

function formatCurrency(value: number) {
  const sign = value >= 0 ? "+" : "-";

  return `${sign}$${Math.abs(value).toFixed(2)}`;
}

function formatR(value: number) {
  const sign = value >= 0 ? "+" : "";

  return `${sign}${value.toFixed(2)}R avg`;
}