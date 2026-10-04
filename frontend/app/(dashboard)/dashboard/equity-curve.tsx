"use client";

import { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";

import {
  getEquityCurve,
  type AnalyticsFilters,
  type EquityCurvePoint,
} from "@/lib/api/analytics";

import { getAccessToken } from "@/lib/auth/token";

interface Props {
  filters: AnalyticsFilters;
}

export default function EquityCurve({ filters }: Props) {
  const [data, setData] = useState<EquityCurvePoint[]>([]);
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

        const result = await getEquityCurve(token, filters);
        setData(result);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load equity curve",
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [filters]);

  if (loading) {
    return <ChartState message="Loading equity curve..." />;
  }

  if (error) {
    return <ChartState message={error} error />;
  }

  if (!data.length) {
    return <ChartState message="No closed trades yet." />;
  }

  const option = {
    tooltip: {
      trigger: "axis",
      backgroundColor: "#211A16",
      borderColor: "#3A2D25",
      textStyle: {
        color: "#F3E8DC",
      },
      formatter: (params: Array<{ dataIndex: number }>) => {
        const point = data[params[0].dataIndex];

        return `
          <strong>${point.symbol}</strong>
          <br/>
          P&L: ${formatCurrency(point.pnl)}
          <br/>
          Equity: ${formatCurrency(point.equity)}
          <br/>
          Drawdown: ${formatCurrency(point.drawdown)}
          <br/>
          R: ${
            point.rMultiple === null
              ? "N/A"
              : `${point.rMultiple.toFixed(2)}R`
          }
        `;
      },
    },
    grid: {
      top: 20,
      right: 20,
      bottom: 40,
      left: 55,
    },
    xAxis: {
      type: "category",
      data: data.map((point) =>
        new Date(point.exitTime).toLocaleDateString(),
      ),
      axisLabel: {
        color: "#B8A79A",
      },
      axisLine: {
        lineStyle: {
          color: "#3A2D25",
        },
      },
    },
    yAxis: {
      type: "value",
      axisLabel: {
        color: "#B8A79A",
        formatter: (value: number) => `$${value}`,
      },
      splitLine: {
        lineStyle: {
          color: "#3A2D25",
        },
      },
    },
    series: [
      {
        name: "Equity",
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        data: data.map((point) => point.cumulativePnl),
        lineStyle: {
          width: 3,
          color: "#B9825B",
        },
        itemStyle: {
          color: "#B9825B",
        },
        areaStyle: {
          opacity: 0.08,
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