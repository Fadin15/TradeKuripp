import { apiFetch } from "./client";

export interface AnalyticsFilters {
  accountId?: string;
  symbol?: string;
  direction?: "LONG" | "SHORT";
  outcome?: "WIN" | "LOSS" | "BREAKEVEN";
  setupId?: string;
  sessionId?: string;
  startDate?: string;
  endDate?: string;
}

export interface AnalyticsSummary {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  winRate: number;
  grossProfit: number;
  grossLoss: number;
  netPnl: number;
  profitFactor: number;
  averageWin: number;
  averageLoss: number;
  expectancy: number;
  averageR: number;
  maxDrawdown: number;
}

export interface EquityCurvePoint {
  tradeId: string;
  symbol: string;
  direction: "LONG" | "SHORT";
  exitTime: string;
  pnl: number;
  cumulativePnl: number;
  equity: number;
  drawdown: number;
  rMultiple: number | null;
}

export interface SetupPerformance {
  setupId: string | null;
  setupName: string;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  winRate: number;
  grossProfit: number;
  grossLoss: number;
  netPnl: number;
  profitFactor: number | null;
  averageWin: number;
  averageLoss: number;
  expectancy: number;
  averageR: number;
}

export interface SessionPerformance {
  sessionId: string | null;
  sessionName: string;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  winRate: number;
  grossProfit: number;
  grossLoss: number;
  netPnl: number;
  profitFactor: number | null;
  averageWin: number;
  averageLoss: number;
  expectancy: number;
  averageR: number;
}

export interface SymbolPerformance {
  symbol: string;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  winRate: number;
  grossProfit: number;
  grossLoss: number;
  netPnl: number;
  profitFactor: number | null;
  averageWin: number;
  averageLoss: number;
  expectancy: number;
  averageR: number;
}

export interface DirectionPerformance {
  direction: "LONG" | "SHORT";
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  winRate: number;
  grossProfit: number;
  grossLoss: number;
  netPnl: number;
  profitFactor: number | null;
  averageWin: number;
  averageLoss: number;
  expectancy: number;
  averageR: number;
}

export interface RDistributionPoint {
  tradeId: string;
  exitTime: string;
  rMultiple: number | null;
  outcome: "WIN" | "LOSS" | "BREAKEVEN";
}

export interface CalendarPerformance {
  date: string;
  trades: number;
  wins: number;
  losses: number;
  breakeven: number;
  netPnl: number;
}

function buildQuery(filters: AnalyticsFilters = {}): string {
  const params = new URLSearchParams();

  if (filters.accountId) {
    params.set("accountId", filters.accountId);
  }

  if (filters.symbol) {
    params.set("symbol", filters.symbol.trim().toUpperCase());
  }

  if (filters.direction) {
    params.set("direction", filters.direction);
  }

  if (filters.outcome) {
    params.set("outcome", filters.outcome);
  }

  if (filters.setupId) {
    params.set("setupId", filters.setupId);
  }

  if (filters.sessionId) {
    params.set("sessionId", filters.sessionId);
  }

  if (filters.startDate) {
    params.set("startDate", filters.startDate);
  }

  if (filters.endDate) {
    params.set("endDate", filters.endDate);
  }

  const query = params.toString();

  return query ? `?${query}` : "";
}

export async function getAnalyticsSummary(
  token: string,
  filters: AnalyticsFilters = {},
): Promise<AnalyticsSummary> {
  return apiFetch<AnalyticsSummary>(
    `/analytics/summary${buildQuery(filters)}`,
    {
      method: "GET",
      token,
    },
  );
}

export async function getEquityCurve(
  token: string,
  filters: AnalyticsFilters = {},
): Promise<EquityCurvePoint[]> {
  return apiFetch<EquityCurvePoint[]>(
    `/analytics/equity-curve${buildQuery(filters)}`,
    {
      method: "GET",
      token,
    },
  );
}

export async function getSetupPerformance(
  token: string,
  filters: AnalyticsFilters = {},
): Promise<SetupPerformance[]> {
  return apiFetch<SetupPerformance[]>(
    `/analytics/by-setup${buildQuery(filters)}`,
    {
      method: "GET",
      token,
    },
  );
}

export async function getSessionPerformance(
  token: string,
  filters: AnalyticsFilters = {},
): Promise<SessionPerformance[]> {
  return apiFetch<SessionPerformance[]>(
    `/analytics/by-session${buildQuery(filters)}`,
    {
      method: "GET",
      token,
    },
  );
}

export async function getSymbolPerformance(
  token: string,
  filters: AnalyticsFilters = {},
): Promise<SymbolPerformance[]> {
  return apiFetch<SymbolPerformance[]>(
    `/analytics/by-symbol${buildQuery(filters)}`,
    {
      method: "GET",
      token,
    },
  );
}

export async function getDirectionPerformance(
  token: string,
  filters: AnalyticsFilters = {},
): Promise<DirectionPerformance[]> {
  return apiFetch<DirectionPerformance[]>(
    `/analytics/by-direction${buildQuery(filters)}`,
    {
      method: "GET",
      token,
    },
  );
}

export async function getRDistribution(
  token: string,
  filters: AnalyticsFilters = {},
): Promise<RDistributionPoint[]> {
  return apiFetch<RDistributionPoint[]>(
    `/analytics/r-distribution${buildQuery(filters)}`,
    {
      method: "GET",
      token,
    },
  );
}

export async function getCalendarPerformance(
  token: string,
  filters: AnalyticsFilters = {},
): Promise<CalendarPerformance[]> {
  return apiFetch<CalendarPerformance[]>(
    `/analytics/calendar${buildQuery(filters)}`,
    {
      method: "GET",
      token,
    },
  );
}