"use client";

import { useEffect, useMemo, useState } from "react";

import {
  getCalendarPerformance,
  type AnalyticsFilters,
  type CalendarPerformance as CalendarPerformanceData,
} from "@/lib/api/analytics";

import { getAccessToken } from "@/lib/auth/token";

interface Props {
  filters: AnalyticsFilters;
}

interface CalendarDay {
  date: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  trades: number;
  wins: number;
  losses: number;
  breakeven: number;
  netPnl: number;
}

interface CalendarWeek {
  days: CalendarDay[];
  netPnl: number;
  trades: number;
}

const WEEKDAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

export default function CalendarPerformance({
  filters,
}: Props) {
  const [data, setData] = useState<
    CalendarPerformanceData[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentMonth, setCurrentMonth] =
    useState(() => {
      const now = new Date();

      return new Date(
        now.getFullYear(),
        now.getMonth(),
        1,
      );
    });

  /*
   * Load only the month currently being displayed.
   *
   * Existing dashboard filters are preserved.
   */
  const monthFilters = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const monthStart = formatDate(
      new Date(year, month, 1),
    );

    const monthEnd = formatDate(
      new Date(year, month + 1, 0),
    );

    const startDate =
      filters.startDate &&
      filters.startDate > monthStart
        ? filters.startDate
        : monthStart;

    const endDate =
      filters.endDate &&
      filters.endDate < monthEnd
        ? filters.endDate
        : monthEnd;

    /*
     * If the user's selected date range does not
     * overlap this month, return an impossible range.
     */
    if (startDate > endDate) {
      return {
        ...filters,
        startDate: monthStart,
        endDate: monthEnd,
      };
    }

    return {
      ...filters,
      startDate,
      endDate,
    };
  }, [currentMonth, filters]);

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

        const result =
          await getCalendarPerformance(
            token,
            monthFilters,
          );

        setData(result);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load calendar performance",
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [monthFilters]);

  const calendarWeeks = useMemo(() => {
    return buildCalendarWeeks(
      currentMonth,
      data,
      filters,
    );
  }, [currentMonth, data, filters]);

  const monthLabel = currentMonth.toLocaleDateString(
    "en-US",
    {
      month: "long",
    },
  );

  const yearLabel = currentMonth.getFullYear();

  function goToPreviousMonth() {
    setCurrentMonth(
      (current) =>
        new Date(
          current.getFullYear(),
          current.getMonth() - 1,
          1,
        ),
    );
  }

  function goToNextMonth() {
    setCurrentMonth(
      (current) =>
        new Date(
          current.getFullYear(),
          current.getMonth() + 1,
          1,
        ),
    );
  }

  function goToToday() {
    const now = new Date();

    setCurrentMonth(
      new Date(
        now.getFullYear(),
        now.getMonth(),
        1,
      ),
    );
  }

  return (
    <div className="space-y-4">
      {/* Calendar Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToPreviousMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-elevated text-muted-foreground transition hover:bg-primary/10 hover:text-foreground"
            aria-label="Previous month"
          >
            <ChevronLeftIcon />
          </button>

          <div className="min-w-[150px] text-center">
            <span className="text-sm font-semibold">
              {monthLabel}
            </span>

            <span className="ml-1.5 text-sm text-muted-foreground">
              {yearLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={goToNextMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-elevated text-muted-foreground transition hover:bg-primary/10 hover:text-foreground"
            aria-label="Next month"
          >
            <ChevronRightIcon />
          </button>
        </div>

        <button
          type="button"
          onClick={goToToday}
          className="self-start rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-primary/10 hover:text-foreground sm:self-auto"
        >
          Today
        </button>
      </div>

      {/* Loading */}
      {loading ? (
        <CalendarSkeleton />
      ) : error ? (
        <ChartState message={error} error />
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            {/* Weekday Header */}
            <div className="grid grid-cols-[repeat(7,minmax(0,1fr))_92px] gap-1.5">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="px-2 py-2 text-center text-[11px] font-medium text-muted-foreground"
                >
                  {day}
                </div>
              ))}

              <div className="px-2 py-2 text-center text-[11px] font-medium text-muted-foreground">
                Weekly
              </div>
            </div>

            {/* Calendar Weeks */}
            <div className="space-y-1.5">
              {calendarWeeks.map(
                (week, weekIndex) => (
                  <CalendarWeekRow
                    key={weekIndex}
                    week={week}
                  />
                ),
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================
   Calendar Week
========================= */

function CalendarWeekRow({
  week,
}: {
  week: CalendarWeek;
}) {
  return (
    <div className="grid grid-cols-[repeat(7,minmax(0,1fr))_92px] gap-1.5">
      {week.days.map((day) => (
        <CalendarDayCell
          key={day.date}
          day={day}
        />
      ))}

      <WeeklyCell week={week} />
    </div>
  );
}

/* =========================
   Day Cell
========================= */

function CalendarDayCell({
  day,
}: {
  day: CalendarDay;
}) {
  const hasTrades = day.trades > 0;

  const pnlClass =
    day.netPnl > 0
      ? "text-profit"
      : day.netPnl < 0
        ? "text-loss"
        : "text-muted-foreground";

  const backgroundClass =
    !hasTrades
      ? "bg-surface"
      : day.netPnl > 0
        ? "bg-profit/[0.08]"
        : day.netPnl < 0
          ? "bg-loss/[0.08]"
          : "bg-surface-elevated";

  return (
    <div
      className={`
        relative min-h-[92px] rounded-lg border
        p-2.5 transition
        ${backgroundClass}
        ${
          day.isToday
            ? "border-primary-light ring-1 ring-primary-light/30"
            : "border-border"
        }
        ${
          !day.isCurrentMonth
            ? "opacity-35"
            : "hover:border-primary-light/50"
        }
      `}
    >
      {/* Day Number */}
      <div className="flex items-start justify-between">
        <span
          className={`
            text-xs font-medium
            ${
              day.isToday
                ? "flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white"
                : "text-muted-foreground"
            }
          `}
        >
          {day.dayNumber}
        </span>

        {hasTrades ? (
          <span className="text-[10px] text-muted-foreground">
            {day.trades}{" "}
            {day.trades === 1
              ? "trade"
              : "trades"}
          </span>
        ) : null}
      </div>

      {/* P&L */}
      {hasTrades ? (
        <div className="mt-4">
          <p
            className={`text-sm font-semibold ${pnlClass}`}
          >
            {formatCurrency(day.netPnl)}
          </p>

          <div className="mt-1 flex gap-2 text-[10px] text-muted-foreground">
            {day.wins > 0 ? (
              <span>
                {day.wins}W
              </span>
            ) : null}

            {day.losses > 0 ? (
              <span>
                {day.losses}L
              </span>
            ) : null}

            {day.breakeven > 0 ? (
              <span>
                {day.breakeven}BE
              </span>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-4 text-[11px] text-muted-foreground/40">
          —
        </div>
      )}
    </div>
  );
}

/* =========================
   Weekly Cell
========================= */

function WeeklyCell({
  week,
}: {
  week: CalendarWeek;
}) {
  const pnlClass =
    week.netPnl > 0
      ? "text-profit"
      : week.netPnl < 0
        ? "text-loss"
        : "text-muted-foreground";

  const backgroundClass =
    week.netPnl > 0
      ? "bg-profit/[0.06]"
      : week.netPnl < 0
        ? "bg-loss/[0.06]"
        : "bg-surface";

  return (
    <div
      className={`
        flex min-h-[92px]
        flex-col justify-center
        rounded-lg border
        border-border
        p-2.5
        ${backgroundClass}
      `}
    >
      <p
        className={`text-sm font-semibold ${pnlClass}`}
      >
        {formatCurrency(week.netPnl)}
      </p>

      <p className="mt-1 text-[10px] text-muted-foreground">
        {week.trades}{" "}
        {week.trades === 1
          ? "trade"
          : "trades"}
      </p>
    </div>
  );
}

/* =========================
   Build Calendar
========================= */

function buildCalendarWeeks(
  month: Date,
  data: CalendarPerformanceData[],
  filters: AnalyticsFilters,
): CalendarWeek[] {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  const firstDay = new Date(
    year,
    monthIndex,
    1,
  );

  const lastDay = new Date(
    year,
    monthIndex + 1,
    0,
  );

  /*
   * Start on Sunday.
   *
   * This also creates the previous-month
   * dates visible in the calendar.
   */
  const calendarStart = new Date(
    year,
    monthIndex,
    1 - firstDay.getDay(),
  );

  /*
   * End on Saturday.
   */
  const calendarEnd = new Date(
    year,
    monthIndex,
    lastDay.getDate() +
      (6 - lastDay.getDay()),
  );

  const dataMap = new Map(
    data.map((item) => [
      item.date,
      item,
    ]),
  );

  /*
   * Respect the user's explicit date filter
   * when deciding whether a day is active.
   */
  const filteredStart = filters.startDate
    ? parseDate(filters.startDate)
    : null;

  const filteredEnd = filters.endDate
    ? parseDate(filters.endDate)
    : null;

  const days: CalendarDay[] = [];

  const today = new Date();

  for (
    let current = new Date(calendarStart);
    current <= calendarEnd;
    current.setDate(
      current.getDate() + 1,
    )
  ) {
    const date = formatDate(current);

    const item = dataMap.get(date);

    const insideFilterRange =
      (!filteredStart ||
        current >= filteredStart) &&
      (!filteredEnd ||
        current <= filteredEnd);

    days.push({
      date,
      dayNumber: current.getDate(),
      isCurrentMonth:
        current.getMonth() === monthIndex,
      isToday:
        isSameDate(current, today),
      trades:
        insideFilterRange
          ? item?.trades ?? 0
          : 0,
      wins:
        insideFilterRange
          ? item?.wins ?? 0
          : 0,
      losses:
        insideFilterRange
          ? item?.losses ?? 0
          : 0,
      breakeven:
        insideFilterRange
          ? item?.breakeven ?? 0
          : 0,
      netPnl:
        insideFilterRange
          ? item?.netPnl ?? 0
          : 0,
    });
  }

  const weeks: CalendarWeek[] = [];

  for (
    let index = 0;
    index < days.length;
    index += 7
  ) {
    const weekDays = days.slice(
      index,
      index + 7,
    );

    weeks.push({
      days: weekDays,
      netPnl: weekDays.reduce(
        (total, day) =>
          total + day.netPnl,
        0,
      ),
      trades: weekDays.reduce(
        (total, day) =>
          total + day.trades,
        0,
      ),
    });
  }

  return weeks;
}

/* =========================
   Helpers
========================= */

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");
  const day = String(
    date.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDate(value: string) {
  const [
    year,
    month,
    day,
  ] = value
    .split("-")
    .map(Number);

  return new Date(
    year,
    month - 1,
    day,
  );
}

function isSameDate(
  first: Date,
  second: Date,
) {
  return (
    first.getFullYear() ===
      second.getFullYear() &&
    first.getMonth() ===
      second.getMonth() &&
    first.getDate() ===
      second.getDate()
  );
}

function formatCurrency(value: number) {
  const sign = value >= 0 ? "+" : "-";

  return `${sign}$${Math.abs(value).toFixed(2)}`;
}

/* =========================
   Loading State
========================= */

function CalendarSkeleton() {
  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-[repeat(7,minmax(0,1fr))_92px] gap-1.5">
        {Array.from({ length: 8 }).map(
          (_, index) => (
            <div
              key={index}
              className="h-6"
            />
          ),
        )}
      </div>

      {Array.from({ length: 6 }).map(
        (_, row) => (
          <div
            key={row}
            className="grid grid-cols-[repeat(7,minmax(0,1fr))_92px] gap-1.5"
          >
            {Array.from({
              length: 8,
            }).map((_, cell) => (
              <div
                key={cell}
                className="h-[92px] animate-pulse rounded-lg border border-border bg-surface-elevated"
              />
            ))}
          </div>
        ),
      )}
    </div>
  );
}

/* =========================
   Empty / Error
========================= */

function ChartState({
  message,
  error = false,
}: {
  message: string;
  error?: boolean;
}) {
  return (
    <div className="flex min-h-[300px] items-center justify-center">
      <p
        className={
          error
            ? "text-sm text-loss"
            : "text-sm text-muted-foreground"
        }
      >
        {message}
      </p>
    </div>
  );
}

/* =========================
   Icons
========================= */

function ChevronLeftIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}