import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '../generated/prisma/client';

import { AnalyticsService } from './analytics.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  const prismaMock = {
    trade: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          AnalyticsService,
          {
            provide: PrismaService,
            useValue: prismaMock,
          },
        ],
      }).compile();

    service = module.get<AnalyticsService>(
      AnalyticsService,
    );
  });

  // =========================================================
  // getSummary
  // =========================================================

  describe('getSummary', () => {
    it('should calculate trading performance correctly', async () => {
      prismaMock.trade.findMany.mockResolvedValue([
        {
          pnl: new Prisma.Decimal(200),
          rMultiple: new Prisma.Decimal(2),
          outcome: 'WIN',
          exitTime: new Date('2026-09-01T10:00:00Z'),
        },
        {
          pnl: new Prisma.Decimal(100),
          rMultiple: new Prisma.Decimal(1),
          outcome: 'WIN',
          exitTime: new Date('2026-09-02T10:00:00Z'),
        },
        {
          pnl: new Prisma.Decimal(-50),
          rMultiple: new Prisma.Decimal(-1),
          outcome: 'LOSS',
          exitTime: new Date('2026-09-03T10:00:00Z'),
        },
        {
          pnl: new Prisma.Decimal(0),
          rMultiple: new Prisma.Decimal(0),
          outcome: 'BREAKEVEN',
          exitTime: new Date('2026-09-04T10:00:00Z'),
        },
      ]);

      const result = await service.getSummary(
        'test-user-id',
        {},
      );

      expect(result.totalTrades).toBe(4);
      expect(result.winningTrades).toBe(2);
      expect(result.losingTrades).toBe(1);
      expect(result.breakevenTrades).toBe(1);
      expect(result.winRate).toBe(50);
      expect(result.grossProfit).toBe(300);
      expect(result.grossLoss).toBe(50);
      expect(result.netPnl).toBe(250);
      expect(result.profitFactor).toBe(6);
      expect(result.averageWin).toBe(150);
      expect(result.averageLoss).toBe(50);
      expect(result.expectancy).toBe(62.5);
      expect(result.averageR).toBe(0.5);
      expect(result.maxDrawdown).toBe(-50);
    });

    it('should return zero values when there are no trades', async () => {
      prismaMock.trade.findMany.mockResolvedValue([]);

      const result = await service.getSummary(
        'test-user-id',
        {},
      );

      expect(result.totalTrades).toBe(0);
      expect(result.winningTrades).toBe(0);
      expect(result.losingTrades).toBe(0);
      expect(result.breakevenTrades).toBe(0);
      expect(result.winRate).toBe(0);
      expect(result.grossProfit).toBe(0);
      expect(result.grossLoss).toBe(0);
      expect(result.netPnl).toBe(0);
      expect(result.profitFactor).toBe(0);
      expect(result.averageWin).toBe(0);
      expect(result.averageLoss).toBe(0);
      expect(result.expectancy).toBe(0);
      expect(result.averageR).toBe(0);
      expect(result.maxDrawdown).toBe(0);
    });

    it('should calculate maximum drawdown correctly', async () => {
      prismaMock.trade.findMany.mockResolvedValue([
        {
          pnl: new Prisma.Decimal(100),
          rMultiple: new Prisma.Decimal(1),
          outcome: 'WIN',
          exitTime: new Date('2026-09-01T10:00:00Z'),
        },
        {
          pnl: new Prisma.Decimal(50),
          rMultiple: new Prisma.Decimal(0.5),
          outcome: 'WIN',
          exitTime: new Date('2026-09-02T10:00:00Z'),
        },
        {
          pnl: new Prisma.Decimal(-80),
          rMultiple: new Prisma.Decimal(-0.8),
          outcome: 'LOSS',
          exitTime: new Date('2026-09-03T10:00:00Z'),
        },
        {
          pnl: new Prisma.Decimal(-100),
          rMultiple: new Prisma.Decimal(-1),
          outcome: 'LOSS',
          exitTime: new Date('2026-09-04T10:00:00Z'),
        },
      ]);

      const result = await service.getSummary(
        'test-user-id',
        {},
      );

      expect(result.netPnl).toBe(-30);
      expect(result.maxDrawdown).toBe(-180);
    });

    it('should pass analytics filters to Prisma', async () => {
      prismaMock.trade.findMany.mockResolvedValue([]);

      await service.getSummary(
        'test-user-id',
        {
          accountId: 'account-1',
          symbol: 'nq',
          direction: 'LONG',
          outcome: 'WIN',
          setupId: 'setup-1',
          sessionId: 'session-1',
          startDate: '2026-09-01',
          endDate: '2026-09-30',
        },
      );

      expect(
        prismaMock.trade.findMany,
      ).toHaveBeenCalledTimes(1);

      const call =
        prismaMock.trade.findMany.mock.calls[0][0];

      expect(call.where.account).toEqual({
        userId: 'test-user-id',
      });

      expect(call.where.status).toBe('CLOSED');
      expect(call.where.accountId).toBe('account-1');
      expect(call.where.symbol).toBe('NQ');
      expect(call.where.direction).toBe('LONG');
      expect(call.where.outcome).toBe('WIN');
      expect(call.where.setupId).toBe('setup-1');
      expect(call.where.sessionId).toBe('session-1');
      expect(call.where.exitTime).toBeDefined();

      expect(call.where.exitTime.gte).toEqual(
        new Date('2026-09-01'),
      );

      expect(call.where.exitTime.lte).toBeDefined();
    });
  });

  // =========================================================
  // getEquityCurve
  // =========================================================

  describe('getEquityCurve', () => {
    it('should build the equity curve in chronological order', async () => {
      prismaMock.trade.findMany.mockResolvedValue([
        {
          id: 'trade-1',
          symbol: 'NQ',
          direction: 'LONG',
          pnl: new Prisma.Decimal(100),
          rMultiple: new Prisma.Decimal(1),
          exitTime: new Date('2026-09-01T10:00:00Z'),
        },
        {
          id: 'trade-2',
          symbol: 'NQ',
          direction: 'SHORT',
          pnl: new Prisma.Decimal(50),
          rMultiple: new Prisma.Decimal(0.5),
          exitTime: new Date('2026-09-02T10:00:00Z'),
        },
        {
          id: 'trade-3',
          symbol: 'NQ',
          direction: 'LONG',
          pnl: new Prisma.Decimal(-80),
          rMultiple: new Prisma.Decimal(-0.8),
          exitTime: new Date('2026-09-03T10:00:00Z'),
        },
        {
          id: 'trade-4',
          symbol: 'NQ',
          direction: 'SHORT',
          pnl: new Prisma.Decimal(-100),
          rMultiple: new Prisma.Decimal(-1),
          exitTime: new Date('2026-09-04T10:00:00Z'),
        },
      ]);

      const result = await service.getEquityCurve(
        'test-user-id',
        {},
      );

      expect(result).toHaveLength(4);

      expect(result[0]).toMatchObject({
        tradeId: 'trade-1',
        pnl: 100,
        cumulativePnl: 100,
        equity: 100,
        drawdown: 0,
        rMultiple: 1,
      });

      expect(result[1]).toMatchObject({
        tradeId: 'trade-2',
        pnl: 50,
        cumulativePnl: 150,
        equity: 150,
        drawdown: 0,
        rMultiple: 0.5,
      });

      expect(result[2]).toMatchObject({
        tradeId: 'trade-3',
        pnl: -80,
        cumulativePnl: 70,
        equity: 70,
        drawdown: -80,
        rMultiple: -0.8,
      });

      expect(result[3]).toMatchObject({
        tradeId: 'trade-4',
        pnl: -100,
        cumulativePnl: -30,
        equity: -30,
        drawdown: -180,
        rMultiple: -1,
      });
    });

    it('should return an empty array when there are no closed trades', async () => {
      prismaMock.trade.findMany.mockResolvedValue([]);

      const result = await service.getEquityCurve(
        'test-user-id',
        {},
      );

      expect(result).toEqual([]);
    });
  });

  // =========================================================
  // getBySetup
  // =========================================================

  describe('getBySetup', () => {
    it('should group trades by setup and calculate metrics correctly', async () => {
      prismaMock.trade.findMany.mockResolvedValue([
        {
          setupId: 'setup-1',
          setup: {
            id: 'setup-1',
            name: 'Liquidity Sweep',
          },
          pnl: new Prisma.Decimal(200),
          rMultiple: new Prisma.Decimal(2),
          outcome: 'WIN',
        },
        {
          setupId: 'setup-1',
          setup: {
            id: 'setup-1',
            name: 'Liquidity Sweep',
          },
          pnl: new Prisma.Decimal(-50),
          rMultiple: new Prisma.Decimal(-1),
          outcome: 'LOSS',
        },
        {
          setupId: 'setup-2',
          setup: {
            id: 'setup-2',
            name: 'London Breakout',
          },
          pnl: new Prisma.Decimal(100),
          rMultiple: new Prisma.Decimal(1),
          outcome: 'WIN',
        },
        {
          setupId: null,
          setup: null,
          pnl: new Prisma.Decimal(25),
          rMultiple: new Prisma.Decimal(0.5),
          outcome: 'WIN',
        },
      ]);

      const result = await service.getBySetup(
        'test-user-id',
        {},
      );

      expect(result).toHaveLength(3);

      const liquiditySweep = result.find(
        (item) => item.setupId === 'setup-1',
      );

      expect(liquiditySweep).toMatchObject({
        setupId: 'setup-1',
        setupName: 'Liquidity Sweep',
        totalTrades: 2,
        winningTrades: 1,
        losingTrades: 1,
        netPnl: 150,
        grossProfit: 200,
        grossLoss: 50,
      });

      expect(liquiditySweep?.winRate).toBe(50);
      expect(liquiditySweep?.profitFactor).toBe(4);
      expect(liquiditySweep?.averageR).toBe(0.5);

      const londonBreakout = result.find(
        (item) => item.setupId === 'setup-2',
      );

      expect(londonBreakout).toMatchObject({
        setupId: 'setup-2',
        setupName: 'London Breakout',
        totalTrades: 1,
        winningTrades: 1,
        losingTrades: 0,
        netPnl: 100,
      });

      const noSetup = result.find(
        (item) => item.setupId === null,
      );

      expect(noSetup).toMatchObject({
        setupId: null,
        setupName: 'No Setup',
        totalTrades: 1,
        winningTrades: 1,
        netPnl: 25,
      });
    });

    it('should return an empty array when there are no trades', async () => {
      prismaMock.trade.findMany.mockResolvedValue([]);

      const result = await service.getBySetup(
        'test-user-id',
        {},
      );

      expect(result).toEqual([]);
    });
  });

  // =========================================================
  // getBySession
  // =========================================================

  describe('getBySession', () => {
    it('should group trades by session and calculate metrics correctly', async () => {
      prismaMock.trade.findMany.mockResolvedValue([
        {
          sessionId: 'session-1',
          session: {
            id: 'session-1',
            name: 'London',
          },
          pnl: new Prisma.Decimal(300),
          rMultiple: new Prisma.Decimal(3),
          outcome: 'WIN',
        },
        {
          sessionId: 'session-1',
          session: {
            id: 'session-1',
            name: 'London',
          },
          pnl: new Prisma.Decimal(-100),
          rMultiple: new Prisma.Decimal(-1),
          outcome: 'LOSS',
        },
        {
          sessionId: 'session-2',
          session: {
            id: 'session-2',
            name: 'New York',
          },
          pnl: new Prisma.Decimal(150),
          rMultiple: new Prisma.Decimal(1.5),
          outcome: 'WIN',
        },
        {
          sessionId: null,
          session: null,
          pnl: new Prisma.Decimal(-25),
          rMultiple: new Prisma.Decimal(-0.5),
          outcome: 'LOSS',
        },
      ]);

      const result = await service.getBySession(
        'test-user-id',
        {},
      );

      expect(result).toHaveLength(3);

      const london = result.find(
        (item) => item.sessionId === 'session-1',
      );

      expect(london).toMatchObject({
        sessionId: 'session-1',
        sessionName: 'London',
        totalTrades: 2,
        winningTrades: 1,
        losingTrades: 1,
        netPnl: 200,
        grossProfit: 300,
        grossLoss: 100,
      });

      expect(london?.winRate).toBe(50);
      expect(london?.profitFactor).toBe(3);
      expect(london?.averageR).toBe(1);

      const newYork = result.find(
        (item) => item.sessionId === 'session-2',
      );

      expect(newYork).toMatchObject({
        sessionId: 'session-2',
        sessionName: 'New York',
        totalTrades: 1,
        winningTrades: 1,
        netPnl: 150,
      });

      const noSession = result.find(
        (item) => item.sessionId === null,
      );

      expect(noSession).toMatchObject({
        sessionId: null,
        sessionName: 'No Session',
        totalTrades: 1,
        losingTrades: 1,
        netPnl: -25,
      });
    });

    it('should return an empty array when there are no trades', async () => {
      prismaMock.trade.findMany.mockResolvedValue([]);

      const result = await service.getBySession(
        'test-user-id',
        {},
      );

      expect(result).toEqual([]);
    });
  });

  // =========================================================
  // getByDirection
  // =========================================================

  describe('getByDirection', () => {
    it('should calculate metrics separately for LONG and SHORT trades', async () => {
      prismaMock.trade.findMany.mockResolvedValue([
        {
          direction: 'LONG',
          pnl: new Prisma.Decimal(200),
          rMultiple: new Prisma.Decimal(2),
          outcome: 'WIN',
        },
        {
          direction: 'LONG',
          pnl: new Prisma.Decimal(-50),
          rMultiple: new Prisma.Decimal(-1),
          outcome: 'LOSS',
        },
        {
          direction: 'SHORT',
          pnl: new Prisma.Decimal(100),
          rMultiple: new Prisma.Decimal(1),
          outcome: 'WIN',
        },
        {
          direction: 'SHORT',
          pnl: new Prisma.Decimal(-25),
          rMultiple: new Prisma.Decimal(-0.5),
          outcome: 'LOSS',
        },
      ]);

      const result = await service.getByDirection(
        'test-user-id',
        {},
      );

      expect(result).toHaveLength(2);

      const long = result.find(
        (item) => item.direction === 'LONG',
      );

      expect(long).toMatchObject({
        direction: 'LONG',
        totalTrades: 2,
        winningTrades: 1,
        losingTrades: 1,
        grossProfit: 200,
        grossLoss: 50,
        netPnl: 150,
      });

      expect(long?.winRate).toBe(50);
      expect(long?.profitFactor).toBe(4);
      expect(long?.averageR).toBe(0.5);

      const short = result.find(
        (item) => item.direction === 'SHORT',
      );

      expect(short).toMatchObject({
        direction: 'SHORT',
        totalTrades: 2,
        winningTrades: 1,
        losingTrades: 1,
        grossProfit: 100,
        grossLoss: 25,
        netPnl: 75,
      });

      expect(short?.winRate).toBe(50);
      expect(short?.profitFactor).toBe(4);
      expect(short?.averageR).toBe(0.25);
    });

    it('should return zero-value groups when there are no trades', async () => {
      prismaMock.trade.findMany.mockResolvedValue([]);

      const result = await service.getByDirection(
        'test-user-id',
        {},
      );

      expect(result).toHaveLength(2);

      const long = result.find(
        (item) => item.direction === 'LONG',
      );

      const short = result.find(
        (item) => item.direction === 'SHORT',
      );

      expect(long?.totalTrades).toBe(0);
      expect(long?.netPnl).toBe(0);

      expect(short?.totalTrades).toBe(0);
      expect(short?.netPnl).toBe(0);
    });
  });

  // =========================================================
  // getRDistribution
  // =========================================================

  describe('getRDistribution', () => {
    it('should return R-multiple distribution data', async () => {
      prismaMock.trade.findMany.mockResolvedValue([
        {
          id: 'trade-1',
          exitTime: new Date('2026-09-01T10:00:00Z'),
          rMultiple: new Prisma.Decimal(2),
          outcome: 'WIN',
        },
        {
          id: 'trade-2',
          exitTime: new Date('2026-09-02T10:00:00Z'),
          rMultiple: new Prisma.Decimal(-1),
          outcome: 'LOSS',
        },
        {
          id: 'trade-3',
          exitTime: new Date('2026-09-03T10:00:00Z'),
          rMultiple: new Prisma.Decimal(0),
          outcome: 'BREAKEVEN',
        },
        {
          id: 'trade-4',
          exitTime: new Date('2026-09-04T10:00:00Z'),
          rMultiple: new Prisma.Decimal(1.5),
          outcome: 'WIN',
        },
      ]);

      const result = await service.getRDistribution(
        'test-user-id',
        {},
      );

      expect(result).toHaveLength(4);

      expect(result[0]).toMatchObject({
        tradeId: 'trade-1',
        rMultiple: 2,
        outcome: 'WIN',
      });

      expect(result[1]).toMatchObject({
        tradeId: 'trade-2',
        rMultiple: -1,
        outcome: 'LOSS',
      });

      expect(result[2]).toMatchObject({
        tradeId: 'trade-3',
        rMultiple: 0,
        outcome: 'BREAKEVEN',
      });

      expect(result[3]).toMatchObject({
        tradeId: 'trade-4',
        rMultiple: 1.5,
        outcome: 'WIN',
      });
    });

    it('should return an empty array when there are no R-multiple trades', async () => {
      prismaMock.trade.findMany.mockResolvedValue([]);

      const result = await service.getRDistribution(
        'test-user-id',
        {},
      );

      expect(result).toEqual([]);
    });
  });

  // =========================================================
  // getBySymbol
  // =========================================================

  describe('getBySymbol', () => {
    it('should group trades by symbol and calculate metrics correctly', async () => {
      prismaMock.trade.findMany.mockResolvedValue([
        {
          symbol: 'NQ',
          pnl: new Prisma.Decimal(200),
          rMultiple: new Prisma.Decimal(2),
          outcome: 'WIN',
        },
        {
          symbol: 'NQ',
          pnl: new Prisma.Decimal(-50),
          rMultiple: new Prisma.Decimal(-1),
          outcome: 'LOSS',
        },
        {
          symbol: 'ES',
          pnl: new Prisma.Decimal(100),
          rMultiple: new Prisma.Decimal(1),
          outcome: 'WIN',
        },
        {
          symbol: 'EURUSD',
          pnl: new Prisma.Decimal(-25),
          rMultiple: new Prisma.Decimal(-0.5),
          outcome: 'LOSS',
        },
      ]);

      const result = await service.getBySymbol(
        'test-user-id',
        {},
      );

      expect(result).toHaveLength(3);

      const nq = result.find(
        (item) => item.symbol === 'NQ',
      );

      expect(nq).toMatchObject({
        symbol: 'NQ',
        totalTrades: 2,
        winningTrades: 1,
        losingTrades: 1,
        grossProfit: 200,
        grossLoss: 50,
        netPnl: 150,
      });

      expect(nq?.winRate).toBe(50);
      expect(nq?.profitFactor).toBe(4);
      expect(nq?.averageR).toBe(0.5);

      const es = result.find(
        (item) => item.symbol === 'ES',
      );

      expect(es).toMatchObject({
        symbol: 'ES',
        totalTrades: 1,
        winningTrades: 1,
        losingTrades: 0,
        netPnl: 100,
      });

      const eurusd = result.find(
        (item) => item.symbol === 'EURUSD',
      );

      expect(eurusd).toMatchObject({
        symbol: 'EURUSD',
        totalTrades: 1,
        winningTrades: 0,
        losingTrades: 1,
        netPnl: -25,
      });
    });

    it('should return an empty array when there are no trades', async () => {
      prismaMock.trade.findMany.mockResolvedValue([]);

      const result = await service.getBySymbol(
        'test-user-id',
        {},
      );

      expect(result).toEqual([]);
    });
  });

  // =========================================================
  // getCalendar
  // =========================================================

  describe('getCalendar', () => {
    it('should group trades by calendar date', async () => {
      prismaMock.trade.findMany.mockResolvedValue([
        {
          exitTime: new Date('2026-09-01T10:00:00Z'),
          pnl: new Prisma.Decimal(200),
          outcome: 'WIN',
        },
        {
          exitTime: new Date('2026-09-01T15:00:00Z'),
          pnl: new Prisma.Decimal(-50),
          outcome: 'LOSS',
        },
        {
          exitTime: new Date('2026-09-01T18:00:00Z'),
          pnl: new Prisma.Decimal(0),
          outcome: 'BREAKEVEN',
        },
        {
          exitTime: new Date('2026-09-02T10:00:00Z'),
          pnl: new Prisma.Decimal(100),
          outcome: 'WIN',
        },
        {
          exitTime: new Date('2026-09-03T10:00:00Z'),
          pnl: new Prisma.Decimal(-25),
          outcome: 'LOSS',
        },
      ]);

      const result = await service.getCalendar(
        'test-user-id',
        {},
      );

      expect(result).toHaveLength(3);

      const septemberFirst = result.find(
        (item) => item.date === '2026-09-01',
      );

      expect(septemberFirst).toMatchObject({
        date: '2026-09-01',
        trades: 3,
        wins: 1,
        losses: 1,
        breakeven: 1,
        netPnl: 150,
      });

      const septemberSecond = result.find(
        (item) => item.date === '2026-09-02',
      );

      expect(septemberSecond).toMatchObject({
        date: '2026-09-02',
        trades: 1,
        wins: 1,
        losses: 0,
        breakeven: 0,
        netPnl: 100,
      });

      const septemberThird = result.find(
        (item) => item.date === '2026-09-03',
      );

      expect(septemberThird).toMatchObject({
        date: '2026-09-03',
        trades: 1,
        wins: 0,
        losses: 1,
        breakeven: 0,
        netPnl: -25,
      });
    });

    it('should return an empty array when there are no trades', async () => {
      prismaMock.trade.findMany.mockResolvedValue([]);

      const result = await service.getCalendar(
        'test-user-id',
        {},
      );

      expect(result).toEqual([]);
    });
  });
});