"use client";

import { useEffect, useRef, useState } from "react";

import {
  Responsive,
  useContainerWidth,
  verticalCompactor,
  type Layout,
  type ResponsiveLayouts,
} from "react-grid-layout";

import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

import AnalyticsFilters from "./analytics-filters";
import CalendarPerformance from "./calendar-performance";
import DirectionPerformance from "./direction-performance";
import EquityCurve from "./equity-curve";
import RDistribution from "./r-distribution";
import SessionPerformance from "./session-performance";
import SetupPerformance from "./setup-performance";
import SymbolPerformance from "./symbol-performance";

import {
  getAnalyticsSummary,
  type AnalyticsFilters as AnalyticsFiltersType,
  type AnalyticsSummary,
} from "@/lib/api/analytics";

import { getAccessToken } from "@/lib/auth/token";

/* =========================================================
   DASHBOARD STORAGE
   ========================================================= */

const STORAGE_KEY = "tradekuripp-dashboard-layout-v4";

/* =========================================================
   DEFAULT DASHBOARD LAYOUT
   ========================================================= */

/*
  Desktop:

  ┌──────────────────────────────────────────────┐
  │ Summary cards                                │
  ├────────────────────────────────┬─────────────┤
  │ Equity Curve                   │ Setup       │
  │                                │             │
  ├────────────────┬───────────────┴─────────────┤
  │ Session        │ Symbol                      │
  ├────────────────┴───────────────┬─────────────┤
  │ Direction                     │ R Distribution│
  ├──────────────────────────────────────────────┤
  │                                              │
  │              Trading Calendar                │
  │                                              │
  └──────────────────────────────────────────────┘
*/

const DEFAULT_LAYOUTS: ResponsiveLayouts = {
  /* =======================================================
     DESKTOP
     ======================================================= */

  lg: [
    {
      i: "equity",
      x: 0,
      y: 0,
      w: 8,
      h: 5,
      minW: 4,
      minH: 4,
    },

    {
      i: "setup",
      x: 8,
      y: 0,
      w: 4,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "session",
      x: 0,
      y: 5,
      w: 6,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "symbol",
      x: 6,
      y: 5,
      w: 6,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "direction",
      x: 0,
      y: 10,
      w: 6,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "r-distribution",
      x: 6,
      y: 10,
      w: 6,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "calendar",
      x: 0,
      y: 15,
      w: 12,
      h: 8,
      minW: 6,
      minH: 7,
    },
  ],

  /* =======================================================
     TABLET
     ======================================================= */

  md: [
    {
      i: "equity",
      x: 0,
      y: 0,
      w: 7,
      h: 5,
      minW: 4,
      minH: 4,
    },

    {
      i: "setup",
      x: 7,
      y: 0,
      w: 3,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "session",
      x: 0,
      y: 5,
      w: 5,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "symbol",
      x: 5,
      y: 5,
      w: 5,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "direction",
      x: 0,
      y: 10,
      w: 5,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "r-distribution",
      x: 5,
      y: 10,
      w: 5,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "calendar",
      x: 0,
      y: 15,
      w: 10,
      h: 8,
      minW: 6,
      minH: 7,
    },
  ],

  /* =======================================================
     SMALL TABLET
     ======================================================= */

  sm: [
    {
      i: "equity",
      x: 0,
      y: 0,
      w: 6,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "setup",
      x: 0,
      y: 5,
      w: 6,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "session",
      x: 0,
      y: 10,
      w: 6,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "symbol",
      x: 0,
      y: 15,
      w: 6,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "direction",
      x: 0,
      y: 20,
      w: 6,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "r-distribution",
      x: 0,
      y: 25,
      w: 6,
      h: 5,
      minW: 3,
      minH: 4,
    },

    {
      i: "calendar",
      x: 0,
      y: 30,
      w: 6,
      h: 8,
      minW: 4,
      minH: 7,
    },
  ],

  /* =======================================================
     MOBILE
     ======================================================= */

  xs: [
    {
      i: "equity",
      x: 0,
      y: 0,
      w: 4,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "setup",
      x: 0,
      y: 5,
      w: 4,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "session",
      x: 0,
      y: 10,
      w: 4,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "symbol",
      x: 0,
      y: 15,
      w: 4,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "direction",
      x: 0,
      y: 20,
      w: 4,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "r-distribution",
      x: 0,
      y: 25,
      w: 4,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "calendar",
      x: 0,
      y: 30,
      w: 4,
      h: 8,
      minW: 3,
      minH: 7,
    },
  ],

  /* =======================================================
     VERY SMALL MOBILE
     ======================================================= */

  xxs: [
    {
      i: "equity",
      x: 0,
      y: 0,
      w: 2,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "setup",
      x: 0,
      y: 5,
      w: 2,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "session",
      x: 0,
      y: 10,
      w: 2,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "symbol",
      x: 0,
      y: 15,
      w: 2,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "direction",
      x: 0,
      y: 20,
      w: 2,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "r-distribution",
      x: 0,
      y: 25,
      w: 2,
      h: 5,
      minW: 2,
      minH: 4,
    },

    {
      i: "calendar",
      x: 0,
      y: 30,
      w: 2,
      h: 8,
      minW: 2,
      minH: 7,
    },
  ],
};

/* =========================================================
   DASHBOARD CARD
   ========================================================= */

type DashboardCardProps = {
  title: string;
  description: string;
  children: React.ReactNode;
  customizeMode: boolean;
};

function DashboardCard({
  title,
  description,
  children,
  customizeMode,
}: DashboardCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  /*
    When RGL resizes a widget, charts inside the widget need
    to know that their container dimensions changed.
  */
  useEffect(() => {
    const element = cardRef.current;

    if (!element) {
      return;
    }

    let frame = 0;

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        window.dispatchEvent(new Event("resize"));
      });
    });

    observer.observe(element);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface"
    >
      {/* Header */}

      <div
        className={[
          "flex shrink-0 items-center justify-between",
          "border-b border-border px-5 py-4",
          customizeMode
            ? "dashboard-widget-handle cursor-move select-none"
            : "",
        ].join(" ")}
      >
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-foreground">
            {title}
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            {description}
          </p>
        </div>

        {customizeMode ? (
          <span className="ml-3 shrink-0 rounded-md border border-border bg-surface-elevated px-2 py-1 text-[10px] text-muted-foreground">
            Drag
          </span>
        ) : null}
      </div>

      {/* Content */}

      <div className="min-h-0 flex-1 overflow-hidden p-4">
        {children}
      </div>
    </div>
  );
}

/* =========================================================
   SUMMARY CARDS
   ========================================================= */

type SummaryCardsProps = {
  summary: AnalyticsSummary | null;
  loading: boolean;
};

function SummaryCards({
  summary,
  loading,
}: SummaryCardsProps) {
  const cards = [
    {
      label: "Net P&L",
      value:
        summary?.netPnl !== undefined
          ? summary.netPnl.toFixed(2)
          : "—",
      color:
        summary && summary.netPnl > 0
          ? "text-profit"
          : summary && summary.netPnl < 0
            ? "text-loss"
            : "text-foreground",
    },

    {
      label: "Win Rate",
      value:
        summary?.winRate !== undefined
          ? `${summary.winRate.toFixed(2)}%`
          : "—",
      color: "text-foreground",
    },

    {
      label: "Profit Factor",
      value:
        summary?.profitFactor !== null &&
        summary?.profitFactor !== undefined
          ? summary.profitFactor.toFixed(2)
          : "—",
      color: "text-foreground",
    },

    {
      label: "Expectancy",
      value:
        summary?.expectancy !== undefined
          ? summary.expectancy.toFixed(2)
          : "—",
      color:
        summary && summary.expectancy > 0
          ? "text-profit"
          : summary && summary.expectancy < 0
            ? "text-loss"
            : "text-foreground",
    },

    {
      label: "Max Drawdown",
      value:
        summary?.maxDrawdown !== undefined
          ? summary.maxDrawdown.toFixed(2)
          : "—",
      color:
        summary && summary.maxDrawdown < 0
          ? "text-loss"
          : "text-foreground",
    },
  ];

  return (
    <section className="grid grid-cols-2 gap-4 xl:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-border bg-surface px-5 py-4"
        >
          <p className="text-xs font-medium text-muted-foreground">
            {card.label}
          </p>

          {loading ? (
            <div className="mt-2 h-7 w-24 animate-pulse rounded bg-surface-elevated" />
          ) : (
            <p
              className={`mt-2 text-xl font-semibold ${card.color}`}
            >
              {card.value}
            </p>
          )}
        </div>
      ))}
    </section>
  );
}

/* =========================================================
   DASHBOARD PAGE
   ========================================================= */

export default function DashboardPage() {
  const [filters, setFilters] =
    useState<AnalyticsFiltersType>({});

  const [summary, setSummary] =
    useState<AnalyticsSummary | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [customizeMode, setCustomizeMode] =
    useState(false);

  const [layouts, setLayouts] =
    useState<ResponsiveLayouts>(DEFAULT_LAYOUTS);

  const {
    width,
    containerRef,
    mounted,
  } = useContainerWidth({
    measureBeforeMount: true,
    initialWidth: 1200,
  });

  /* =======================================================
     LOAD SAVED LAYOUT
     ======================================================= */

  useEffect(() => {
    try {
      const saved =
        window.localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        return;
      }

      const parsed = JSON.parse(saved) as ResponsiveLayouts;

      if (
        parsed &&
        typeof parsed === "object"
      ) {
        setLayouts(parsed);
      }
    } catch {
      // Ignore invalid localStorage.
    }
  }, []);

  /* =======================================================
     LOAD ANALYTICS SUMMARY
     ======================================================= */

  useEffect(() => {
    async function loadSummary() {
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
          await getAnalyticsSummary(
            token,
            filters,
          );

        setSummary(result);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load analytics",
        );
      } finally {
        setLoading(false);
      }
    }

    loadSummary();
  }, [filters]);

  /* =======================================================
     SAVE LAYOUT
     ======================================================= */

  function handleLayoutChange(
    _currentLayout: Layout,
    allLayouts: ResponsiveLayouts,
  ) {
    setLayouts(allLayouts);

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(allLayouts),
      );
    } catch {
      // Ignore storage errors.
    }

    /*
      Tell charts to recalculate their dimensions.
    */
    requestAnimationFrame(() => {
      window.dispatchEvent(
        new Event("resize"),
      );
    });
  }

  /* =======================================================
     RESET LAYOUT
     ======================================================= */

  function resetLayout() {
    const freshLayouts =
      structuredClone(DEFAULT_LAYOUTS);

    setLayouts(freshLayouts);

    try {
      window.localStorage.removeItem(
        STORAGE_KEY,
      );
    } catch {
      // Ignore storage errors.
    }

    requestAnimationFrame(() => {
      window.dispatchEvent(
        new Event("resize"),
      );
    });
  }

  /* =======================================================
     RENDER
     ======================================================= */

  return (
    <div className="space-y-6">

      {/* ===================================================
          HEADER
          =================================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

        {/* Title */}

        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Trading Dashboard
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Your trading performance at a glance.
          </p>
        </div>

        {/* =================================================
            ACTIONS
            ================================================= */}

        <div className="flex shrink-0 items-center gap-2">

          {/* FILTERS */}

          <AnalyticsFilters
            filters={filters}
            onChange={setFilters}
          />

          {/* CUSTOMIZE */}

          {customizeMode ? (
            <>
              {/* RESET */}

              <button
                type="button"
                onClick={resetLayout}
                className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-surface-elevated hover:text-foreground"
              >
                Reset
              </button>

              {/* DONE */}

              <button
                type="button"
                onClick={() =>
                  setCustomizeMode(false)
                }
                className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-primary-light"
              >
                Done
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() =>
                setCustomizeMode(true)
              }
              className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-surface-elevated hover:text-foreground"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect
                  x="3"
                  y="3"
                  width="7"
                  height="7"
                  rx="1"
                />

                <rect
                  x="14"
                  y="3"
                  width="7"
                  height="7"
                  rx="1"
                />

                <rect
                  x="3"
                  y="14"
                  width="7"
                  height="7"
                  rx="1"
                />

                <rect
                  x="14"
                  y="14"
                  width="7"
                  height="7"
                  rx="1"
                />
              </svg>

              Customize
            </button>
          )}
        </div>
      </div>

      {/* ===================================================
          ERROR
          =================================================== */}

      {error ? (
        <div className="rounded-xl border border-loss/30 bg-loss/10 p-4">
          <p className="text-sm text-loss">
            {error}
          </p>
        </div>
      ) : null}

      {/* ===================================================
          SUMMARY
          =================================================== */}

      <SummaryCards
        summary={summary}
        loading={loading}
      />

      {/* ===================================================
          DASHBOARD GRID
          =================================================== */}

      <div
        ref={containerRef}
        className={
          customizeMode
            ? "dashboard-customizing"
            : ""
        }
      >
        {mounted ? (
          <Responsive
            width={width}
            layouts={layouts}

            breakpoints={{
              lg: 1200,
              md: 996,
              sm: 768,
              xs: 480,
              xxs: 0,
            }}

            cols={{
              lg: 12,
              md: 10,
              sm: 6,
              xs: 4,
              xxs: 2,
            }}

            rowHeight={70}

            margin={[16, 16]}

            containerPadding={[0, 0]}

            compactor={verticalCompactor}

            dragConfig={{
              enabled: customizeMode,
              handle:
                ".dashboard-widget-handle",
              bounded: true,
            }}

            resizeConfig={{
              enabled: customizeMode,
              handles: ["se"],
            }}

            onLayoutChange={
              handleLayoutChange
            }
          >

            {/* =================================================
                EQUITY CURVE
                ================================================= */}

            <div key="equity">
              <DashboardCard
                title="Equity Curve"
                description="Cumulative trading performance"
                customizeMode={
                  customizeMode
                }
              >
                <div className="h-full min-h-0 w-full">
                  <EquityCurve
                    filters={filters}
                  />
                </div>
              </DashboardCard>
            </div>

            {/* =================================================
                SETUP PERFORMANCE
                ================================================= */}

            <div key="setup">
              <DashboardCard
                title="P&L by Setup"
                description="Performance across trading setups"
                customizeMode={
                  customizeMode
                }
              >
                <div className="h-full min-h-0 w-full">
                  <SetupPerformance
                    filters={filters}
                  />
                </div>
              </DashboardCard>
            </div>

            {/* =================================================
                SESSION PERFORMANCE
                ================================================= */}

            <div key="session">
              <DashboardCard
                title="P&L by Session"
                description="Performance across trading sessions"
                customizeMode={
                  customizeMode
                }
              >
                <div className="h-full min-h-0 w-full">
                  <SessionPerformance
                    filters={filters}
                  />
                </div>
              </DashboardCard>
            </div>

            {/* =================================================
                SYMBOL PERFORMANCE
                ================================================= */}

            <div key="symbol">
              <DashboardCard
                title="P&L by Symbol"
                description="Performance by instrument"
                customizeMode={
                  customizeMode
                }
              >
                <div className="h-full min-h-0 w-full">
                  <SymbolPerformance
                    filters={filters}
                  />
                </div>
              </DashboardCard>
            </div>

            {/* =================================================
                DIRECTION PERFORMANCE
                ================================================= */}

            <div key="direction">
              <DashboardCard
                title="Long vs Short"
                description="Trade distribution by direction"
                customizeMode={
                  customizeMode
                }
              >
                <div className="h-full min-h-0 w-full">
                  <DirectionPerformance
                    filters={filters}
                  />
                </div>
              </DashboardCard>
            </div>

            {/* =================================================
                R DISTRIBUTION
                ================================================= */}

            <div key="r-distribution">
              <DashboardCard
                title="R-Multiple Distribution"
                description="Distribution of your trade outcomes in R"
                customizeMode={
                  customizeMode
                }
              >
                <div className="h-full min-h-0 w-full">
                  <RDistribution
                    filters={filters}
                  />
                </div>
              </DashboardCard>
            </div>

            {/* =================================================
                TRADING CALENDAR
                ================================================= */}

            <div key="calendar">
              <DashboardCard
                title="Trading Calendar"
                description="Daily trading performance"
                customizeMode={
                  customizeMode
                }
              >
                <div className="h-full min-h-0 w-full overflow-auto">
                  <CalendarPerformance
                    filters={filters}
                  />
                </div>
              </DashboardCard>
            </div>

          </Responsive>
        ) : null}
      </div>
    </div>
  );
}