"use client";

import { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";

import {
  getDirectionPerformance,
  type AnalyticsFilters,
  type DirectionPerformance,
} from "@/lib/api/analytics";

import { getAccessToken } from "@/lib/auth/token";

interface Props {
  filters: AnalyticsFilters;
}

export default function DirectionPerformance({ filters }: Props) {
  const [data, setData] = useState<DirectionPerformance[]>([]);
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

        const result = await getDirectionPerformance(token, filters);
        setData(result);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load direction performance",
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [filters]);

  if (loading) {
    return <ChartState message="Loading direction performance..." />;
  }

  if (error) {
    return <ChartState message={error} error />;
  }

  if (!data.length) {
    return <ChartState message="No direction data yet." />;
  }

  const option = {
    tooltip: {
      trigger: "item",
      backgroundColor: "#211A16",
      borderColor: "#3A2D25",
      textStyle: { color: "#F3E8DC" },
      formatter: (params: { name: string; value: number }) => {
        const point = data.find((item) => item.direction === params.name);

        if (!point) {
          return "";
        }

        return `
          <strong>${point.direction}</strong>
          <br/>
          Trades: ${point.totalTrades}
          <br/>
          Win Rate: ${point.winRate.toFixed(2)}%
          <br/>
          Net P&L: ${formatCurrency(point.netPnl)}
          <br/>
          Average R: ${point.averageR.toFixed(2)}R
        `;
      },
    },
    legend: {
      bottom: 0,
      textStyle: {
        color: "#B8A79A",
      },
    },
    series: [
      {
        type: "pie",
        radius: ["45%", "72%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: true,
        label: {
          color: "#F3E8DC",
          formatter: "{b}\n{c} trades",
        },
        data: data.map((item) => ({
          name: item.direction,
          value: item.totalTrades,
        })),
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