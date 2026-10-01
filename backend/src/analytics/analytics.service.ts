import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}


  private buildTradeWhere(
  userId: string,
  query: AnalyticsQueryDto,
): Prisma.TradeWhereInput {
  const where: Prisma.TradeWhereInput = {
    account: {
      userId,
    },
    status: 'CLOSED',
  };

  if (query.accountId) {
    where.accountId = query.accountId;
  }

  if (query.symbol) {
    where.symbol = query.symbol.toUpperCase();
  }

  if (query.setupId) {
    where.setupId = query.setupId;
  }

  if (query.sessionId) {
    where.sessionId = query.sessionId;
  }

  if (query.direction) {
    where.direction = query.direction;
  }

  if (query.outcome) {
    where.outcome = query.outcome;
  }

  if (query.startDate || query.endDate) {
    where.exitTime = {};

    if (query.startDate) {
      where.exitTime.gte = new Date(query.startDate);
    }

    if (query.endDate) {
      const endDate = new Date(query.endDate);

      if (
        query.endDate.length === 10 &&
        /^\d{4}-\d{2}-\d{2}$/.test(query.endDate)
      ) {
        endDate.setUTCHours(23, 59, 59, 999);
      }

      where.exitTime.lte = endDate;
    }
  }

  return where;
}


  async getSummary(
    userId: string,
    query: AnalyticsQueryDto,
  ) {
    const where = this.buildTradeWhere(userId, query);

    const trades = await this.prisma.trade.findMany({
      where,
      select: {
        pnl: true,
        rMultiple: true,
        outcome: true,
        exitTime: true,
      },
      orderBy: {
        exitTime: 'asc',
      },
    });

    const totalTrades = trades.length;

    const winningTrades = trades.filter(
      (trade) => trade.outcome === 'WIN',
    ).length;

    const losingTrades = trades.filter(
      (trade) => trade.outcome === 'LOSS',
    ).length;

    const breakevenTrades = trades.filter(
      (trade) => trade.outcome === 'BREAKEVEN',
    ).length;

    let grossProfit = new Prisma.Decimal(0);
    let grossLoss = new Prisma.Decimal(0);
    let netPnl = new Prisma.Decimal(0);
    let totalR = new Prisma.Decimal(0);

    for (const trade of trades) {
      const pnl = trade.pnl ?? new Prisma.Decimal(0);

      netPnl = netPnl.add(pnl);

      if (pnl.gt(0)) {
        grossProfit = grossProfit.add(pnl);
      }

      if (pnl.lt(0)) {
        grossLoss = grossLoss.add(pnl.abs());
      }

      if (trade.rMultiple !== null) {
        totalR = totalR.add(trade.rMultiple);
      }
    }

    const winRate =
      totalTrades > 0
        ? (winningTrades / totalTrades) * 100
        : 0;

    const profitFactor =
      grossLoss.gt(0)
        ? grossProfit.div(grossLoss).toNumber()
        : grossProfit.gt(0)
          ? null
          : 0;

    const averageWin =
      winningTrades > 0
        ? grossProfit.div(winningTrades).toNumber()
        : 0;

    const averageLoss =
      losingTrades > 0
        ? grossLoss.div(losingTrades).toNumber()
        : 0;

    const averageR =
      trades.length > 0
        ? totalR.div(trades.length).toNumber()
        : 0;

    const expectancy =
      totalTrades > 0
        ? netPnl.div(totalTrades).toNumber()
        : 0;

    /*
     * Calculate maximum drawdown from the chronological
     * closed-trade equity curve.
     */
    let equity = new Prisma.Decimal(0);
    let peakEquity = new Prisma.Decimal(0);
    let maxDrawdown = new Prisma.Decimal(0);

    for (const trade of trades) {
      const pnl = trade.pnl ?? new Prisma.Decimal(0);

      equity = equity.add(pnl);

      if (equity.gt(peakEquity)) {
        peakEquity = equity;
      }

      const drawdown = equity.minus(peakEquity);

      if (drawdown.lt(maxDrawdown)) {
        maxDrawdown = drawdown;
      }
    }

    return {
      totalTrades,
      winningTrades,
      losingTrades,
      breakevenTrades,

      winRate: Number(winRate.toFixed(2)),

      grossProfit: Number(grossProfit.toFixed(2)),
      grossLoss: Number(grossLoss.toFixed(2)),
      netPnl: Number(netPnl.toFixed(2)),

      profitFactor:
        profitFactor === null
          ? null
          : Number(profitFactor.toFixed(4)),

      averageWin: Number(averageWin.toFixed(2)),
      averageLoss: Number(averageLoss.toFixed(2)),

      expectancy: Number(expectancy.toFixed(2)),
      averageR: Number(averageR.toFixed(4)),

      maxDrawdown: Number(maxDrawdown.toFixed(2)),
    };
  }

  async getEquityCurve(
  userId: string,
  query: AnalyticsQueryDto,
) {
  const where = this.buildTradeWhere(userId, query);

  const trades = await this.prisma.trade.findMany({
    where,
    select: {
      id: true,
      symbol: true,
      direction: true,
      pnl: true,
      rMultiple: true,
      exitTime: true,
    },
    orderBy: {
      exitTime: 'asc',
    },
  });

  let cumulativePnl = new Prisma.Decimal(0);
  let peakEquity = new Prisma.Decimal(0);

  return trades.map((trade) => {
    const pnl = trade.pnl ?? new Prisma.Decimal(0);

    cumulativePnl = cumulativePnl.add(pnl);

    if (cumulativePnl.gt(peakEquity)) {
      peakEquity = cumulativePnl;
    }

    const drawdown = cumulativePnl.minus(peakEquity);

    return {
      tradeId: trade.id,
      symbol: trade.symbol,
      direction: trade.direction,
      exitTime: trade.exitTime,
      pnl: Number(pnl.toFixed(2)),
      cumulativePnl: Number(cumulativePnl.toFixed(2)),
      equity: Number(cumulativePnl.toFixed(2)),
      drawdown: Number(drawdown.toFixed(2)),
      rMultiple:
        trade.rMultiple !== null
          ? Number(trade.rMultiple.toFixed(4))
          : null,
    };
  });
}

async getBySetup(
  userId: string,
  query: AnalyticsQueryDto,
) {
  const where = this.buildTradeWhere(userId, query);
  const trades = await this.prisma.trade.findMany({
    where,
    select: {
      setupId: true,
      setup: {
        select: {
          name: true,
        },
      },
      pnl: true,
      rMultiple: true,
      outcome: true,
    },
  });

  const grouped = new Map<
    string,
    {
      setupId: string | null;
      setupName: string;
      trades: typeof trades;
    }
  >();

  for (const trade of trades) {
    const key = trade.setupId ?? 'NO_SETUP';

    if (!grouped.has(key)) {
      grouped.set(key, {
        setupId: trade.setupId,
        setupName: trade.setup?.name ?? 'No Setup',
        trades: [],
      });
    }

    grouped.get(key)!.trades.push(trade);
  }

  return Array.from(grouped.values()).map((group) => {
    const totalTrades = group.trades.length;

    const winningTrades = group.trades.filter(
      (trade) => trade.outcome === 'WIN',
    ).length;

    const losingTrades = group.trades.filter(
      (trade) => trade.outcome === 'LOSS',
    ).length;

    const breakevenTrades = group.trades.filter(
      (trade) => trade.outcome === 'BREAKEVEN',
    ).length;

    let grossProfit = new Prisma.Decimal(0);
    let grossLoss = new Prisma.Decimal(0);
    let netPnl = new Prisma.Decimal(0);
    let totalR = new Prisma.Decimal(0);

    for (const trade of group.trades) {
      const pnl = trade.pnl ?? new Prisma.Decimal(0);

      netPnl = netPnl.add(pnl);

      if (pnl.gt(0)) {
        grossProfit = grossProfit.add(pnl);
      }

      if (pnl.lt(0)) {
        grossLoss = grossLoss.add(pnl.abs());
      }

      if (trade.rMultiple !== null) {
        totalR = totalR.add(trade.rMultiple);
      }
    }

    const winRate =
      totalTrades > 0
        ? (winningTrades / totalTrades) * 100
        : 0;

    const profitFactor =
      grossLoss.gt(0)
        ? grossProfit.div(grossLoss).toNumber()
        : grossProfit.gt(0)
          ? null
          : 0;

    const averageR =
      totalTrades > 0
        ? totalR.div(totalTrades).toNumber()
        : 0;

    return {
      setupId: group.setupId,
      setupName: group.setupName,

      totalTrades,
      winningTrades,
      losingTrades,
      breakevenTrades,

      winRate: Number(winRate.toFixed(2)),

      grossProfit: Number(grossProfit.toFixed(2)),
      grossLoss: Number(grossLoss.toFixed(2)),
      netPnl: Number(netPnl.toFixed(2)),

      profitFactor:
        profitFactor === null
          ? null
          : Number(profitFactor.toFixed(4)),

      averageR: Number(averageR.toFixed(4)),
    };
  });
}


async getBySession(
  userId: string,
  query: AnalyticsQueryDto,
) {
  const where = this.buildTradeWhere(userId, query);

  const trades = await this.prisma.trade.findMany({
    where,
    select: {
      sessionId: true,
      session: {
        select: {
          name: true,
        },
      },
      pnl: true,
      rMultiple: true,
      outcome: true,
    },
  });

  const grouped = new Map<
    string,
    {
      sessionId: string | null;
      sessionName: string;
      trades: typeof trades;
    }
  >();

  for (const trade of trades) {
    const key = trade.sessionId ?? 'NO_SESSION';

    if (!grouped.has(key)) {
      grouped.set(key, {
        sessionId: trade.sessionId,
        sessionName: trade.session?.name ?? 'No Session',
        trades: [],
      });
    }

    grouped.get(key)!.trades.push(trade);
  }

  return Array.from(grouped.values()).map((group) => {
    const totalTrades = group.trades.length;

    const winningTrades = group.trades.filter(
      (trade) => trade.outcome === 'WIN',
    ).length;

    const losingTrades = group.trades.filter(
      (trade) => trade.outcome === 'LOSS',
    ).length;

    const breakevenTrades = group.trades.filter(
      (trade) => trade.outcome === 'BREAKEVEN',
    ).length;

    let grossProfit = new Prisma.Decimal(0);
    let grossLoss = new Prisma.Decimal(0);
    let netPnl = new Prisma.Decimal(0);
    let totalR = new Prisma.Decimal(0);

    for (const trade of group.trades) {
      const pnl = trade.pnl ?? new Prisma.Decimal(0);

      netPnl = netPnl.add(pnl);

      if (pnl.gt(0)) {
        grossProfit = grossProfit.add(pnl);
      }

      if (pnl.lt(0)) {
        grossLoss = grossLoss.add(pnl.abs());
      }

      if (trade.rMultiple !== null) {
        totalR = totalR.add(trade.rMultiple);
      }
    }

    const winRate =
      totalTrades > 0
        ? (winningTrades / totalTrades) * 100
        : 0;

    const profitFactor =
      grossLoss.gt(0)
        ? grossProfit.div(grossLoss).toNumber()
        : grossProfit.gt(0)
          ? null
          : 0;

    const averageR =
      totalTrades > 0
        ? totalR.div(totalTrades).toNumber()
        : 0;

    return {
      sessionId: group.sessionId,
      sessionName: group.sessionName,

      totalTrades,
      winningTrades,
      losingTrades,
      breakevenTrades,

      winRate: Number(winRate.toFixed(2)),

      grossProfit: Number(grossProfit.toFixed(2)),
      grossLoss: Number(grossLoss.toFixed(2)),
      netPnl: Number(netPnl.toFixed(2)),

      profitFactor:
        profitFactor === null
          ? null
          : Number(profitFactor.toFixed(4)),

      averageR: Number(averageR.toFixed(4)),
    };
  });
}

async getCalendar(
  userId: string,
  query: AnalyticsQueryDto,
) {
  const where = this.buildTradeWhere(userId, query);

  const trades = await this.prisma.trade.findMany({
    where,
    select: {
      pnl: true,
      outcome: true,
      exitTime: true,
    },
    orderBy: {
      exitTime: 'asc',
    },
  });

  const grouped = new Map<
    string,
    {
      trades: number;
      wins: number;
      losses: number;
      breakeven: number;
      netPnl: Prisma.Decimal;
    }
  >();

  for (const trade of trades) {
    if (!trade.exitTime) {
      continue;
    }

    const date = trade.exitTime.toISOString().slice(0, 10);

    if (!grouped.has(date)) {
      grouped.set(date, {
        trades: 0,
        wins: 0,
        losses: 0,
        breakeven: 0,
        netPnl: new Prisma.Decimal(0),
      });
    }

    const day = grouped.get(date)!;

    day.trades += 1;

    if (trade.outcome === 'WIN') {
      day.wins += 1;
    }

    if (trade.outcome === 'LOSS') {
      day.losses += 1;
    }

    if (trade.outcome === 'BREAKEVEN') {
      day.breakeven += 1;
    }

    day.netPnl = day.netPnl.add(
      trade.pnl ?? new Prisma.Decimal(0),
    );
  }

  return Array.from(grouped.entries()).map(
    ([date, day]) => ({
      date,
      trades: day.trades,
      wins: day.wins,
      losses: day.losses,
      breakeven: day.breakeven,
      netPnl: Number(day.netPnl.toFixed(2)),
    }),
  );
}

async getByDirection(
  userId: string,
  query: AnalyticsQueryDto,
) {
  const where = this.buildTradeWhere(userId, query);

  const trades = await this.prisma.trade.findMany({
    where,
    select: {
      direction: true,
      pnl: true,
      rMultiple: true,
      outcome: true,
    },
  });

  const directions = ['LONG', 'SHORT'] as const;

  return directions.map((direction) => {
    const directionTrades = trades.filter(
      (trade) => trade.direction === direction,
    );

    const totalTrades = directionTrades.length;

    const winningTrades = directionTrades.filter(
      (trade) => trade.outcome === 'WIN',
    ).length;

    const losingTrades = directionTrades.filter(
      (trade) => trade.outcome === 'LOSS',
    ).length;

    const breakevenTrades = directionTrades.filter(
      (trade) => trade.outcome === 'BREAKEVEN',
    ).length;

    let grossProfit = new Prisma.Decimal(0);
    let grossLoss = new Prisma.Decimal(0);
    let netPnl = new Prisma.Decimal(0);
    let totalR = new Prisma.Decimal(0);

    for (const trade of directionTrades) {
      const pnl = trade.pnl ?? new Prisma.Decimal(0);

      netPnl = netPnl.add(pnl);

      if (pnl.gt(0)) {
        grossProfit = grossProfit.add(pnl);
      }

      if (pnl.lt(0)) {
        grossLoss = grossLoss.add(pnl.abs());
      }

      if (trade.rMultiple !== null) {
        totalR = totalR.add(trade.rMultiple);
      }
    }

    const winRate =
      totalTrades > 0
        ? (winningTrades / totalTrades) * 100
        : 0;

    const profitFactor =
      grossLoss.gt(0)
        ? grossProfit.div(grossLoss).toNumber()
        : grossProfit.gt(0)
          ? null
          : 0;

    const averageR =
      totalTrades > 0
        ? totalR.div(totalTrades).toNumber()
        : 0;

    return {
      direction,

      totalTrades,
      winningTrades,
      losingTrades,
      breakevenTrades,

      winRate: Number(winRate.toFixed(2)),

      grossProfit: Number(grossProfit.toFixed(2)),
      grossLoss: Number(grossLoss.toFixed(2)),
      netPnl: Number(netPnl.toFixed(2)),

      profitFactor:
        profitFactor === null
          ? null
          : Number(profitFactor.toFixed(4)),

      averageR: Number(averageR.toFixed(4)),
    };
  });
}

async getRDistribution(
  userId: string,
  query: AnalyticsQueryDto,
) {
  const where = this.buildTradeWhere(userId, query);
  const trades = await this.prisma.trade.findMany({
    where,
    select: {
      id: true,
      exitTime: true,
      rMultiple: true,
      outcome: true,
    },
    orderBy: {
      exitTime: 'asc',
    },
  });

  return trades.map((trade) => ({
    tradeId: trade.id,
    exitTime: trade.exitTime,
    rMultiple:
      trade.rMultiple !== null
        ? Number(trade.rMultiple.toFixed(4))
        : null,
    outcome: trade.outcome,
  }));
}

async getBySymbol(
  userId: string,
  query: AnalyticsQueryDto,
) {
  const where = this.buildTradeWhere(userId, query);
  const trades = await this.prisma.trade.findMany({
    where,
    select: {
      symbol: true,
      pnl: true,
      rMultiple: true,
      outcome: true,
    },
  });

  const grouped = new Map<
    string,
    {
      symbol: string;
      trades: typeof trades;
    }
  >();

  for (const trade of trades) {
    if (!grouped.has(trade.symbol)) {
      grouped.set(trade.symbol, {
        symbol: trade.symbol,
        trades: [],
      });
    }

    grouped.get(trade.symbol)!.trades.push(trade);
  }

  return Array.from(grouped.values()).map((group) => {
    const totalTrades = group.trades.length;

    const winningTrades = group.trades.filter(
      (trade) => trade.outcome === 'WIN',
    ).length;

    const losingTrades = group.trades.filter(
      (trade) => trade.outcome === 'LOSS',
    ).length;

    const breakevenTrades = group.trades.filter(
      (trade) => trade.outcome === 'BREAKEVEN',
    ).length;

    let grossProfit = new Prisma.Decimal(0);
    let grossLoss = new Prisma.Decimal(0);
    let netPnl = new Prisma.Decimal(0);
    let totalR = new Prisma.Decimal(0);

    for (const trade of group.trades) {
      const pnl = trade.pnl ?? new Prisma.Decimal(0);

      netPnl = netPnl.add(pnl);

      if (pnl.gt(0)) {
        grossProfit = grossProfit.add(pnl);
      }

      if (pnl.lt(0)) {
        grossLoss = grossLoss.add(pnl.abs());
      }

      if (trade.rMultiple !== null) {
        totalR = totalR.add(trade.rMultiple);
      }
    }

    const winRate =
      totalTrades > 0
        ? (winningTrades / totalTrades) * 100
        : 0;

    const profitFactor =
      grossLoss.gt(0)
        ? grossProfit.div(grossLoss).toNumber()
        : grossProfit.gt(0)
          ? null
          : 0;

    const averageR =
      totalTrades > 0
        ? totalR.div(totalTrades).toNumber()
        : 0;

    return {
      symbol: group.symbol,

      totalTrades,
      winningTrades,
      losingTrades,
      breakevenTrades,

      winRate: Number(winRate.toFixed(2)),

      grossProfit: Number(grossProfit.toFixed(2)),
      grossLoss: Number(grossLoss.toFixed(2)),
      netPnl: Number(netPnl.toFixed(2)),

      profitFactor:
        profitFactor === null
          ? null
          : Number(profitFactor.toFixed(4)),

      averageR: Number(averageR.toFixed(4)),
    };
  });
}
}