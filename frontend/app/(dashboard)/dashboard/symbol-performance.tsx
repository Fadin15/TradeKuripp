"use client";

import { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";

import {
  getSymbolPerformance,
  type AnalyticsFilters,
  type SymbolPerformance as SymbolPerformanceData,
} from "@/lib/api/analytics";

import { getAccessToken } from "@/lib/auth/token";

interface Props {
  filters: AnalyticsFilters;
}

export default function SymbolPerformance({ filters }: Props) {
  const [data, setData] = useState<SymbolPerformanceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const token = getAccessToken();

      if (!token) {
        setError("You are not authenticated.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const result = await getSymbolPerformance(token, filters);
        setData(result);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load symbol performance",
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [filters]);

  if (loading) {
    return <ChartState message="Loading symbol performance..." />;
  }

  if (error) {
    return <ChartState message={error} error />;
  }

  if (!data.length) {
    return <ChartState message="No symbol data yet." />;
  }

  const option = {
    tooltip: {
      trigger: "axis",
      backgroundColor: "#211A16",
      borderColor: "#3A2D25",
      textStyle: { color: "#F3E8DC" },
      formatter: (params: Array<{ dataIndex: number }>) => {
        const point = data[params[0].dataIndex];

        return `
          <strong>${point.symbol}</strong>
          <br/>
          Net P&L: ${formatCurrency(point.netPnl)}
          <br/>
          Trades: ${point.totalTrades}
          <br/>
          Win Rate: ${point.winRate.toFixed(2)}%
          <br/>
          Profit Factor: ${
            point.profitFactor === null
              ? "N/A"
              : point.profitFactor.toFixed(2)
          }
        `;
      },
    },
    grid: {
      top: 20,
      right: 20,
      bottom: 50,
      left: 55,
    },
    xAxis: {
      type: "category",
      data: data.map((item) => item.symbol),
      axisLabel: {
        color: "#B8A79A",
      },
      axisLine: {
        lineStyle: { color: "#3A2D25" },
      },
    },
    yAxis: {
      type: "value",
      axisLabel: {
        color: "#B8A79A",
        formatter: (value: number) => `$${value}`,
      },
      splitLine: {
        lineStyle: { color: "#3A2D25" },
      },
    },
    series: [
      {
        type: "bar",
        data: data.map((item) => item.netPnl),
        barMaxWidth: 50,
        itemStyle: {
          color: "#B9825B",
          borderRadius: 6,
        },
      },
    ],
  };

return (
  <div className="h-full min-h-0 w-full">
    <ReactECharts
      option={option}
      style={{
        width: "100%",
        height: "100%",
      }}
      opts={{ renderer: "canvas" }}
    />
  </div>
);
}

function ChartState({
  message,
  error = false,
}: {
  message: string;
  error?: boolean;
}) {
  return (
    <div className="flex h-72 items-center justify-center">
      <p
        className={`text-sm ${
          error ? "text-loss" : "text-muted-foreground"
        }`}
      >
        {message}
      </p>
    </div>
  );
}

function formatCurrency(value: number) {
  const sign = value >= 0 ? "+" : "-";
  return `${sign}$${Math.abs(value).toFixed(2)}`;
}