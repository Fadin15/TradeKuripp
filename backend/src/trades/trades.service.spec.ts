import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { TradesService } from './trades.service';
import { TradeCalculationService } from './trade-calculation.service';

describe('TradesService', () => {
  let service: TradesService;
  let prisma: any;
  let tradeCalculationService: TradeCalculationService;

  const userId = 'user-1';
  const otherUserId = 'user-2';
  const accountId = 'account-1';
  const tradeId = 'trade-1';

  const account = {
    id: accountId,
    userId,
    name: 'My Trading Account',
    accountType: 'PERSONAL',
    currency: 'USD',
  };

  const openTrade = {
    id: tradeId,
    accountId,
    symbol: 'NQ',
    direction: 'LONG',
    status: 'OPEN',
    entryPrice: new Prisma.Decimal('20000'),
    exitPrice: null,
    quantity: new Prisma.Decimal('1'),
    contractMultiplier: new Prisma.Decimal('2'),
    stopLoss: new Prisma.Decimal('19950'),
    takeProfit: new Prisma.Decimal('20100'),
    entryTime: new Date('2026-09-01T10:00:00.000Z'),
    exitTime: null,
    fees: new Prisma.Decimal('0'),
    pnl: null,
    riskAmount: null,
    rMultiple: null,
    outcome: null,
  };

  beforeEach(() => {
    prisma = {
      tradingAccount: {
        findFirst: jest.fn(),
      },

      trade: {
        create: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },

      setup: {
        findFirst: jest.fn(),
      },

      session: {
        findFirst: jest.fn(),
      },

      psychology: {
        findFirst: jest.fn(),
      },

      $transaction: jest.fn(),
    };

    /*
     * Default implementation for Prisma's array-style
     * transaction used by findAll().
     */
    prisma.$transaction.mockImplementation(
      async (operations: Promise<unknown>[]) => {
        return Promise.all(operations);
      },
    );

    tradeCalculationService =
      new TradeCalculationService();

    service = new TradesService(
      prisma,
      tradeCalculationService,
    );
  });

  // ============================================================
  // CREATE
  // ============================================================

  describe('create', () => {
    const dto = {
      accountId,
      symbol: ' nq ',
      direction: 'LONG' as const,
      entryPrice: '20000',
      quantity: '1',
      contractMultiplier: '2',
      stopLoss: '19950',
      takeProfit: '20100',
      entryTime: '2026-09-01T10:00:00.000Z',
      notes: 'Test trade',
    };

    it('should create a valid trade', async () => {
      prisma.tradingAccount.findFirst.mockResolvedValue(
        account,
      );

      prisma.trade.create.mockResolvedValue({
        ...openTrade,
        symbol: 'NQ',
        notes: 'Test trade',
      });

      const result = await service.create(
        userId,
        dto,
      );

      expect(
        prisma.tradingAccount.findFirst,
      ).toHaveBeenCalledWith({
        where: {
          id: accountId,
          userId,
        },
      });

      expect(
        prisma.trade.create,
      ).toHaveBeenCalledWith({
        data: expect.objectContaining({
          accountId,
          symbol: 'NQ',
          direction: 'LONG',
          status: 'OPEN',
          entryPrice: new Prisma.Decimal(
            '20000',
          ),
          quantity: new Prisma.Decimal('1'),
          contractMultiplier:
            new Prisma.Decimal('2'),
          stopLoss: new Prisma.Decimal(
            '19950',
          ),
          takeProfit: new Prisma.Decimal(
            '20100',
          ),
          notes: 'Test trade',
          importSource: 'MANUAL',
        }),
      });

      expect(result).toEqual(
        expect.objectContaining({
          symbol: 'NQ',
        }),
      );
    });

    it('should reject a trade when account does not belong to user', async () => {
      prisma.tradingAccount.findFirst.mockResolvedValue(
        null,
      );

      await expect(
        service.create(userId, dto),
      ).rejects.toThrow(
        new NotFoundException(
          'Trading account not found',
        ),
      );

      expect(
        prisma.trade.create,
      ).not.toHaveBeenCalled();
    });

    it('should reject invalid LONG stop loss', async () => {
      prisma.tradingAccount.findFirst.mockResolvedValue(
        account,
      );

      await expect(
        service.create(userId, {
          ...dto,
          stopLoss: '20050',
        }),
      ).rejects.toThrow(
        BadRequestException,
      );

      expect(
        prisma.trade.create,
      ).not.toHaveBeenCalled();
    });

    it('should reject invalid LONG take profit', async () => {
      prisma.tradingAccount.findFirst.mockResolvedValue(
        account,
      );

      await expect(
        service.create(userId, {
          ...dto,
          takeProfit: '19950',
        }),
      ).rejects.toThrow(
        BadRequestException,
      );

      expect(
        prisma.trade.create,
      ).not.toHaveBeenCalled();
    });

    it('should reject invalid entry time', async () => {
      prisma.tradingAccount.findFirst.mockResolvedValue(
        account,
      );

      await expect(
        service.create(userId, {
          ...dto,
          entryTime: 'invalid-date',
        }),
      ).rejects.toThrow(
        new BadRequestException(
          'Invalid entry time',
        ),
      );

      expect(
        prisma.trade.create,
      ).not.toHaveBeenCalled();
    });

    it('should reject a setup that does not belong to the user', async () => {
      prisma.tradingAccount.findFirst.mockResolvedValue(
        account,
      );

      prisma.setup.findFirst.mockResolvedValue(
        null,
      );

      await expect(
        service.create(userId, {
          ...dto,
          setupId: 'setup-other-user',
        }),
      ).rejects.toThrow(
        new NotFoundException(
          'Setup not found',
        ),
      );

      expect(
        prisma.trade.create,
      ).not.toHaveBeenCalled();
    });

    it('should reject a session that does not belong to the user', async () => {
      prisma.tradingAccount.findFirst.mockResolvedValue(
        account,
      );

      prisma.setup.findFirst.mockResolvedValue({
        id: 'setup-1',
        userId,
      });

      prisma.session.findFirst.mockResolvedValue(
        null,
      );

      await expect(
        service.create(userId, {
          ...dto,
          setupId: 'setup-1',
          sessionId: 'session-other-user',
        }),
      ).rejects.toThrow(
        new NotFoundException(
          'Session not found',
        ),
      );

      expect(
        prisma.trade.create,
      ).not.toHaveBeenCalled();
    });

    it('should reject psychology that does not belong to the user', async () => {
      prisma.tradingAccount.findFirst.mockResolvedValue(
        account,
      );

      prisma.psychology.findFirst.mockResolvedValue(
        null,
      );

      await expect(
        service.create(userId, {
          ...dto,
          psychologyId:
            'psychology-other-user',
        }),
      ).rejects.toThrow(
        new NotFoundException(
          'Psychology entry not found',
        ),
      );

      expect(
        prisma.trade.create,
      ).not.toHaveBeenCalled();
    });
  });

  // ============================================================
  // FIND ALL
  // ============================================================

  describe('findAll', () => {
    it('should return paginated trades for the user', async () => {
      const trades = [
        {
          ...openTrade,
          account,
        },
      ];

      prisma.trade.findMany.mockResolvedValue(
        trades,
      );

      prisma.trade.count.mockResolvedValue(1);

      const result = await service.findAll(
        userId,
        {
          page: 1,
          limit: 25,
        },
      );

      expect(
        prisma.trade.findMany,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            account: {
              userId,
            },
          }),
          skip: 0,
          take: 25,
          orderBy: {
            entryTime: 'desc',
          },
        }),
      );

      expect(
        prisma.trade.count,
      ).toHaveBeenCalledWith({
        where: expect.objectContaining({
          account: {
            userId,
          },
        }),
      });

      expect(result).toEqual({
        data: trades,
        meta: {
          page: 1,
          limit: 25,
          total: 1,
          totalPages: 1,
        },
      });
    });

    it('should apply symbol and account filters', async () => {
      prisma.trade.findMany.mockResolvedValue(
        [],
      );

      prisma.trade.count.mockResolvedValue(0);

      await service.findAll(userId, {
        accountId,
        symbol: ' nq ',
        page: 1,
        limit: 10,
      });

      expect(
        prisma.trade.findMany,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            account: {
              userId,
              id: accountId,
            },
            symbol: {
              equals: 'NQ',
            },
          }),
        }),
      );
    });

    it('should clamp the page to at least 1', async () => {
      prisma.trade.findMany.mockResolvedValue(
        [],
      );

      prisma.trade.count.mockResolvedValue(0);

      const result = await service.findAll(
        userId,
        {
          page: 0,
          limit: 25,
        },
      );

      expect(result.meta.page).toBe(1);

      expect(
        prisma.trade.findMany,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 25,
        }),
      );
    });

    it('should clamp the limit to a maximum of 100', async () => {
      prisma.trade.findMany.mockResolvedValue(
        [],
      );

      prisma.trade.count.mockResolvedValue(0);

      const result = await service.findAll(
        userId,
        {
          page: 1,
          limit: 1000,
        },
      );

      expect(result.meta.limit).toBe(100);

      expect(
        prisma.trade.findMany,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 100,
        }),
      );
    });

    it('should apply date filters', async () => {
      prisma.trade.findMany.mockResolvedValue(
        [],
      );

      prisma.trade.count.mockResolvedValue(0);

      await service.findAll(userId, {
        startDate: '2026-09-01',
        endDate: '2026-09-30',
      });

      const findManyCall =
        prisma.trade.findMany.mock.calls[0][0];

      expect(
        findManyCall.where.entryTime,
      ).toEqual({
        gte: new Date('2026-09-01'),
        lte: new Date(
          '2026-09-30T23:59:59.999Z',
        ),
      });
    });
  });

  // ============================================================
  // FIND ONE
  // ============================================================

  describe('findOne', () => {
    it('should return a trade belonging to the user', async () => {
      const trade = {
        ...openTrade,
        account,
      };

      prisma.trade.findFirst.mockResolvedValue(
        trade,
      );

      const result = await service.findOne(
        userId,
        tradeId,
      );

      expect(
        prisma.trade.findFirst,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: tradeId,
            account: {
              userId,
            },
          },
        }),
      );

      expect(result).toEqual(trade);
    });

    it('should reject a trade belonging to another user', async () => {
      prisma.trade.findFirst.mockResolvedValue(
        null,
      );

      await expect(
        service.findOne(
          otherUserId,
          tradeId,
        ),
      ).rejects.toThrow(
        new NotFoundException(
          'Trade not found',
        ),
      );
    });
  });

  // ============================================================
  // CLOSE
  // ============================================================

  describe('close', () => {
    const closeDto = {
      exitPrice: '20100',
      exitTime:
        '2026-09-01T11:00:00.000Z',
      fees: '5',
    };

    it('should close an open trade and calculate P&L', async () => {
      prisma.trade.findFirst.mockResolvedValue(
        openTrade,
      );

      const updatedTrade = {
        ...openTrade,
        status: 'CLOSED',
        exitPrice:
          new Prisma.Decimal('20100'),
        exitTime: new Date(
          '2026-09-01T11:00:00.000Z',
        ),
        fees: new Prisma.Decimal('5'),
        pnl: new Prisma.Decimal('195'),
        riskAmount:
          new Prisma.Decimal('100'),
        rMultiple:
          new Prisma.Decimal('1.95'),
        outcome: 'WIN',
      };

      prisma.$transaction.mockImplementation(
        async (callback: any) => {
          const tx = {
            trade: {
              findFirst: jest
                .fn()
                .mockResolvedValue(
                  openTrade,
                ),

              update: jest
                .fn()
                .mockResolvedValue(
                  updatedTrade,
                ),
            },
          };

          return callback(tx);
        },
      );

      const result = await service.close(
        userId,
        tradeId,
        closeDto,
      );

      expect(result).toEqual(
        updatedTrade,
      );

      expect(
        prisma.$transaction,
      ).toHaveBeenCalledTimes(1);
    });

    it('should reject a trade that does not exist', async () => {
      prisma.trade.findFirst.mockResolvedValue(
        null,
      );

      await expect(
        service.close(
          userId,
          tradeId,
          closeDto,
        ),
      ).rejects.toThrow(
        new NotFoundException(
          'Trade not found',
        ),
      );

      expect(
        prisma.$transaction,
      ).not.toHaveBeenCalled();
    });

    it('should reject an already closed trade', async () => {
      prisma.trade.findFirst.mockResolvedValue({
        ...openTrade,
        status: 'CLOSED',
      });

      await expect(
        service.close(
          userId,
          tradeId,
          closeDto,
        ),
      ).rejects.toThrow(
        new BadRequestException(
          'Trade is already closed',
        ),
      );

      expect(
        prisma.$transaction,
      ).not.toHaveBeenCalled();
    });

    it('should reject an exit time before entry time', async () => {
      prisma.trade.findFirst.mockResolvedValue(
        openTrade,
      );

      await expect(
        service.close(userId, tradeId, {
          ...closeDto,
          exitTime:
            '2026-09-01T09:00:00.000Z',
        }),
      ).rejects.toThrow(
        new BadRequestException(
          'Exit time must be after entry time',
        ),
      );

      expect(
        prisma.$transaction,
      ).not.toHaveBeenCalled();
    });

    it('should reject an invalid exit time', async () => {
      prisma.trade.findFirst.mockResolvedValue(
        openTrade,
      );

      await expect(
        service.close(userId, tradeId, {
          ...closeDto,
          exitTime: 'invalid-date',
        }),
      ).rejects.toThrow(
        new BadRequestException(
          'Invalid exit time',
        ),
      );

      expect(
        prisma.$transaction,
      ).not.toHaveBeenCalled();
    });

    it('should reject an invalid exit price', async () => {
      prisma.trade.findFirst.mockResolvedValue(
        openTrade,
      );

      await expect(
        service.close(userId, tradeId, {
          ...closeDto,
          exitPrice: '0',
        }),
      ).rejects.toThrow(
        BadRequestException,
      );

      expect(
        prisma.$transaction,
      ).not.toHaveBeenCalled();
    });

    it('should reject negative fees', async () => {
      prisma.trade.findFirst.mockResolvedValue(
        openTrade,
      );

      await expect(
        service.close(userId, tradeId, {
          ...closeDto,
          fees: '-1',
        }),
      ).rejects.toThrow(
        BadRequestException,
      );

      expect(
        prisma.$transaction,
      ).not.toHaveBeenCalled();
    });

    it('should prevent closing a trade that is no longer open', async () => {
      prisma.trade.findFirst.mockResolvedValue(
        openTrade,
      );

      prisma.$transaction.mockImplementation(
        async (callback: any) => {
          const tx = {
            trade: {
              findFirst: jest
                .fn()
                .mockResolvedValue(null),

              update: jest.fn(),
            },
          };

          return callback(tx);
        },
      );

      await expect(
        service.close(
          userId,
          tradeId,
          closeDto,
        ),
      ).rejects.toThrow(
        new BadRequestException(
          'Trade is no longer open',
        ),
      );
    });
  });

  // ============================================================
  // REMOVE
  // ============================================================

  describe('remove', () => {
    it('should delete a trade belonging to the user', async () => {
      prisma.trade.findFirst.mockResolvedValue(
        openTrade,
      );

      prisma.trade.delete.mockResolvedValue(
        openTrade,
      );

      const result = await service.remove(
        userId,
        tradeId,
      );

      expect(
        prisma.trade.findFirst,
      ).toHaveBeenCalledWith({
        where: {
          id: tradeId,
          account: {
            userId,
          },
        },
      });

      expect(
        prisma.trade.delete,
      ).toHaveBeenCalledWith({
        where: {
          id: tradeId,
        },
      });

      expect(result).toEqual({
        message:
          'Trade deleted successfully',
        id: tradeId,
      });
    });

    it('should reject deleting another users trade', async () => {
      prisma.trade.findFirst.mockResolvedValue(
        null,
      );

      await expect(
        service.remove(
          otherUserId,
          tradeId,
        ),
      ).rejects.toThrow(
        new NotFoundException(
          'Trade not found',
        ),
      );

      expect(
        prisma.trade.delete,
      ).not.toHaveBeenCalled();
    });
  });
});