"use client";

import { useEffect, useMemo, useState } from "react";
import ReactECharts from "echarts-for-react";

import {
  getRDistribution,
  type AnalyticsFilters,
  type RDistributionPoint,
} from "@/lib/api/analytics";

import { getAccessToken } from "@/lib/auth/token";

interface Props {
  filters: AnalyticsFilters;
}

export default function RDistribution({ filters }: Props) {
  const [data, setData] = useState<RDistributionPoint[]>([]);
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

        const result = await getRDistribution(token, filters);
        setData(result);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load R distribution",
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [filters]);

  const buckets = useMemo(() => {
    const map = new Map<string, number>();

    for (const trade of data) {
      if (trade.rMultiple === null) {
        continue;
      }

      const r = trade.rMultiple;

      let bucket: string;

      if (r < -2) bucket = "< -2R";
      else if (r < -1) bucket = "-2R to -1R";
      else if (r < 0) bucket = "-1R to 0R";
      else if (r < 1) bucket = "0R to 1R";
      else if (r < 2) bucket = "1R to 2R";
      else bucket = "2R+";

      map.set(bucket, (map.get(bucket) ?? 0) + 1);
    }

    const order = [
      "< -2R",
      "-2R to -1R",
      "-1R to 0R",
      "0R to 1R",
      "1R to 2R",
      "2R+",
    ];

    return order.map((bucket) => ({
      bucket,
      count: map.get(bucket) ?? 0,
    }));
  }, [data]);

  if (loading) {
    return <ChartState message="Loading R distribution..." />;
  }

  if (error) {
    return <ChartState message={error} error />;
  }

  if (!data.length) {
    return <ChartState message="No R-multiple data yet." />;
  }

  const option = {
    tooltip: {
      trigger: "axis",
      backgroundColor: "#211A16",
      borderColor: "#3A2D25",
      textStyle: { color: "#F3E8DC" },
      formatter: (params: Array<{ dataIndex: number }>) => {
        const point = buckets[params[0].dataIndex];

        return `
          <strong>${point.bucket}</strong>
          <br/>
          Trades: ${point.count}
        `;
      },
    },
    grid: {
      top: 20,
      right: 20,
      bottom: 60,
      left: 45,
    },
    xAxis: {
      type: "category",
      data: buckets.map((item) => item.bucket),
      axisLabel: {
        color: "#B8A79A",
        rotate: 25,
      },
      axisLine: {
        lineStyle: { color: "#3A2D25" },
      },
    },
    yAxis: {
      type: "value",
      minInterval: 1,
      axisLabel: {
        color: "#B8A79A",
      },
      splitLine: {
        lineStyle: { color: "#3A2D25" },
      },
    },
    series: [
      {
        type: "bar",
        data: buckets.map((item) => item.count),
        barMaxWidth: 45,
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