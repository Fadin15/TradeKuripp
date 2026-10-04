import { apiFetch } from "./client";

export type TradeDirection = "LONG" | "SHORT";
export type TradeStatus = "OPEN" | "CLOSED";
export type TradeOutcome = "WIN" | "LOSS" | "BREAKEVEN";

export interface TradeAccount {
  id: string;
  name: string;
  accountType: "PERSONAL" | "BROKER" | "PROP";
  currency: string;
}

export interface TradeSetup {
  id: string;
  name: string;
}

export interface TradeSession {
  id: string;
  name: string;
}

export interface TradePsychology {
  id: string;
  name: string;
  type?: string;
}

export interface TradeTag {
  tag: {
    id: string;
    name: string;
  };
}

export interface TradeMistake {
  mistake: {
    id: string;
    name: string;
    category?: string;
  };
}

export interface TradeJournal {
  id: string;
  moodBefore?: string | null;
  moodAfter?: string | null;
  notes?: string | null;
}

export interface TradeScreenshot {
  id: string;
  filename?: string | null;
  url?: string | null;
}

export interface Trade {
  id: string;
  accountId: string;

  symbol: string;
  direction: TradeDirection;
  status: TradeStatus;
  outcome: TradeOutcome | null;

  entryPrice: string;
  exitPrice: string | null;
  quantity: string;
  contractMultiplier: string;

  stopLoss: string | null;
  takeProfit: string | null;

  entryTime: string;
  exitTime: string | null;

  fees: string | null;
  pnl: string | null;
  riskAmount: string | null;
  rMultiple: string | null;

  setupId: string | null;
  sessionId: string | null;
  psychologyId: string | null;

  notes: string | null;
  importSource: string;

  account: TradeAccount;
  setup: TradeSetup | null;
  session: TradeSession | null;
  psychology: TradePsychology | null;

  tags: TradeTag[];
  mistakes: TradeMistake[];
  journal: TradeJournal | null;
  screenshots: TradeScreenshot[];

  createdAt: string;
  updatedAt: string;
}

export interface TradeFilters {
  accountId?: string;
  symbol?: string;
  direction?: TradeDirection;
  outcome?: TradeOutcome;
  setupId?: string;
  sessionId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface TradesResponse {
  data: Trade[];

  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateTradeRequest {
  accountId: string;
  symbol: string;
  direction: TradeDirection;
  entryPrice: string;
  quantity: string;
  contractMultiplier?: string;
  entryTime: string;
  stopLoss?: string;
  takeProfit?: string;
  setupId?: string;
  sessionId?: string;
  psychologyId?: string;
  notes?: string;
}

export interface CloseTradeRequest {
  exitPrice: string;
  exitTime: string;
  fees?: string;
}

function buildQuery(filters: TradeFilters = {}): string {
  const params = new URLSearchParams();

  if (filters.accountId) {
    params.set("accountId", filters.accountId);
  }

  if (filters.symbol) {
    params.set(
      "symbol",
      filters.symbol.trim().toUpperCase(),
    );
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

  if (filters.page) {
    params.set("page", String(filters.page));
  }

  if (filters.limit) {
    params.set("limit", String(filters.limit));
  }

  const query = params.toString();

  return query ? `?${query}` : "";
}

export async function getTrades(
  token: string,
  filters: TradeFilters = {},
): Promise<TradesResponse> {
  return apiFetch<TradesResponse>(
    `/trades${buildQuery(filters)}`,
    {
      method: "GET",
      token,
    },
  );
}

export async function getTrade(
  token: string,
  tradeId: string,
): Promise<Trade> {
  return apiFetch<Trade>(
    `/trades/${tradeId}`,
    {
      method: "GET",
      token,
    },
  );
}

export async function createTrade(
  token: string,
  data: CreateTradeRequest,
): Promise<Trade> {
  return apiFetch<Trade>(
    "/trades",
    {
      method: "POST",
      token,
      body: JSON.stringify(data),
    },
  );
}

export async function closeTrade(
  token: string,
  tradeId: string,
  data: CloseTradeRequest,
): Promise<Trade> {
  return apiFetch<Trade>(
    `/trades/${tradeId}/close`,
    {
      method: "POST",
      token,
      body: JSON.stringify(data),
    },
  );
}

export async function deleteTrade(
  token: string,
  tradeId: string,
): Promise<{
  message: string;
  id: string;
}> {
  return apiFetch(
    `/trades/${tradeId}`,
    {
      method: "DELETE",
      token,
    },
  );
}