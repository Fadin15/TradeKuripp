import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { CreateTradeDto } from './dto/create-trade.dto';
import { CloseTradeDto } from './dto/close-trade.dto';
import { TradeQueryDto } from './dto/trade-query.dto';
import { TradeCalculationService } from './trade-calculation.service';

@Injectable()
export class TradesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tradeCalculationService: TradeCalculationService,
  ) {}

  // ============================================================
  // CREATE
  // ============================================================

  async create(userId: string, dto: CreateTradeDto) {
    const account = await this.prisma.tradingAccount.findFirst({
      where: {
        id: dto.accountId,
        userId,
      },
    });

    if (!account) {
      throw new NotFoundException(
        'Trading account not found',
      );
    }

    const entryPrice = new Prisma.Decimal(
      dto.entryPrice,
    );

    const quantity = new Prisma.Decimal(
      dto.quantity,
    );

    const contractMultiplier =
      new Prisma.Decimal(
        dto.contractMultiplier ?? '1',
      );

    const stopLoss =
      dto.stopLoss !== undefined
        ? new Prisma.Decimal(dto.stopLoss)
        : null;

    const takeProfit =
      dto.takeProfit !== undefined
        ? new Prisma.Decimal(dto.takeProfit)
        : null;

    this.validateCreateTrade({
      direction: dto.direction,
      entryPrice,
      quantity,
      contractMultiplier,
      stopLoss,
      takeProfit,
      entryTime: dto.entryTime,
    });

    await this.validateRelatedEntities(
      userId,
      dto.setupId,
      dto.sessionId,
      dto.psychologyId,
    );

    const trade =
      await this.prisma.trade.create({
        data: {
          accountId: account.id,

          symbol: dto.symbol
            .trim()
            .toUpperCase(),

          direction: dto.direction,
          status: 'OPEN',

          entryPrice,
          quantity,
          contractMultiplier,

          entryTime: new Date(
            dto.entryTime,
          ),

          stopLoss,
          takeProfit,

          setupId: dto.setupId ?? null,
          sessionId: dto.sessionId ?? null,
          psychologyId:
            dto.psychologyId ?? null,

          notes:
            dto.notes?.trim() || null,

          importSource: 'MANUAL',
        },
      });

    return trade;
  }

  // ============================================================
  // FIND ALL
  // ============================================================

  async findAll(
    userId: string,
    query: TradeQueryDto,
  ) {
    const {
      accountId,
      symbol,
      direction,
      outcome,
      setupId,
      sessionId,
      startDate,
      endDate,
      page = 1,
      limit = 25,
    } = query;

    const where: Prisma.TradeWhereInput = {
      account: {
        userId,

        ...(accountId
          ? {
              id: accountId,
            }
          : {}),
      },

      ...(symbol
        ? {
            symbol: {
              equals: symbol
                .trim()
                .toUpperCase(),
            },
          }
        : {}),

      ...(direction
        ? {
            direction,
          }
        : {}),

      ...(outcome
        ? {
            outcome,
          }
        : {}),

      ...(setupId
        ? {
            setupId,
          }
        : {}),

      ...(sessionId
        ? {
            sessionId,
          }
        : {}),
    };

    if (startDate || endDate) {
      where.entryTime = {};

      if (startDate) {
        where.entryTime.gte =
          new Date(startDate);
      }

      if (endDate) {
        const parsedEndDate =
          new Date(endDate);

        /*
         * If the user provides YYYY-MM-DD,
         * treat it as the complete UTC day.
         */
        if (
          endDate.length === 10 &&
          /^\d{4}-\d{2}-\d{2}$/.test(
            endDate,
          )
        ) {
          parsedEndDate.setUTCHours(
            23,
            59,
            59,
            999,
          );
        }

        where.entryTime.lte =
          parsedEndDate;
      }
    }

    const safePage = Math.max(
      1,
      page,
    );

    const safeLimit = Math.min(
      100,
      Math.max(1, limit),
    );

    const skip =
      (safePage - 1) *
      safeLimit;

    const [trades, total] =
      await this.prisma.$transaction([
        this.prisma.trade.findMany({
          where,

          include: {
            account: {
              select: {
                id: true,
                name: true,
                accountType: true,
                currency: true,
              },
            },

            setup: true,
            session: true,
            psychology: true,

            tags: {
              include: {
                tag: true,
              },
            },

            mistakes: {
              include: {
                mistake: true,
              },
            },

            journal: true,
            screenshots: true,
          },

          orderBy: {
            entryTime: 'desc',
          },

          skip,
          take: safeLimit,
        }),

        this.prisma.trade.count({
          where,
        }),
      ]);

    return {
      data: trades,

      meta: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages:
          Math.ceil(
            total / safeLimit,
          ),
      },
    };
  }

  // ============================================================
  // FIND ONE
  // ============================================================

  async findOne(
    userId: string,
    id: string,
  ) {
    const trade =
      await this.prisma.trade.findFirst({
        where: {
          id,

          account: {
            userId,
          },
        },

        include: {
          account: {
            select: {
              id: true,
              name: true,
              accountType: true,
              currency: true,
            },
          },

          setup: true,
          session: true,
          psychology: true,

          tags: {
            include: {
              tag: true,
            },
          },

          mistakes: {
            include: {
              mistake: true,
            },
          },

          journal: true,
          screenshots: true,
        },
      });

    if (!trade) {
      throw new NotFoundException(
        'Trade not found',
      );
    }

    return trade;
  }

  // ============================================================
  // CLOSE
  // ============================================================

  async close(
    userId: string,
    tradeId: string,
    dto: CloseTradeDto,
  ) {
    const trade =
      await this.prisma.trade.findFirst({
        where: {
          id: tradeId,

          account: {
            userId,
          },
        },
      });

    if (!trade) {
      throw new NotFoundException(
        'Trade not found',
      );
    }

    if (trade.status !== 'OPEN') {
      throw new BadRequestException(
        'Trade is already closed',
      );
    }

    const exitTime =
      new Date(dto.exitTime);

    if (
      Number.isNaN(
        exitTime.getTime(),
      )
    ) {
      throw new BadRequestException(
        'Invalid exit time',
      );
    }

    if (
      exitTime <= trade.entryTime
    ) {
      throw new BadRequestException(
        'Exit time must be after entry time',
      );
    }

    const exitPrice =
      new Prisma.Decimal(
        dto.exitPrice,
      );

    const fees =
      new Prisma.Decimal(
        dto.fees ?? '0',
      );

    const calculation =
      this.tradeCalculationService.calculate(
        {
          direction:
            trade.direction,

          entryPrice:
            trade.entryPrice,

          exitPrice,

          quantity:
            trade.quantity,

          contractMultiplier:
            trade.contractMultiplier,

          stopLoss:
            trade.stopLoss,

          fees,
        },
      );

    /*
     * Re-check the trade inside the transaction.
     *
     * This prevents two simultaneous close
     * requests from both successfully closing
     * the same trade.
     */
    return this.prisma.$transaction(
      async (tx) => {
        const currentTrade =
          await tx.trade.findFirst({
            where: {
              id: tradeId,

              account: {
                userId,
              },

              status: 'OPEN',
            },
          });

        if (!currentTrade) {
          throw new BadRequestException(
            'Trade is no longer open',
          );
        }

        return tx.trade.update({
          where: {
            id: tradeId,
          },

          data: {
            status: 'CLOSED',

            exitTime,
            exitPrice,
            fees,

            pnl:
              calculation.pnl,

            riskAmount:
              calculation.riskAmount,

            rMultiple:
              calculation.rMultiple,

            outcome:
              calculation.outcome,
          },
        });
      },
    );
  }

  // ============================================================
  // DELETE
  // ============================================================

  async remove(
    userId: string,
    tradeId: string,
  ) {
    const trade =
      await this.prisma.trade.findFirst({
        where: {
          id: tradeId,

          account: {
            userId,
          },
        },
      });

    if (!trade) {
      throw new NotFoundException(
        'Trade not found',
      );
    }

    await this.prisma.trade.delete({
      where: {
        id: tradeId,
      },
    });

    return {
      message:
        'Trade deleted successfully',

      id: tradeId,
    };
  }

  // ============================================================
  // CREATE VALIDATION
  // ============================================================

  private validateCreateTrade(input: {
    direction: 'LONG' | 'SHORT';
    entryPrice: Prisma.Decimal;
    quantity: Prisma.Decimal;
    contractMultiplier: Prisma.Decimal;
    stopLoss: Prisma.Decimal | null;
    takeProfit: Prisma.Decimal | null;
    entryTime: string;
  }): void {
    if (
      input.entryPrice.lte(0)
    ) {
      throw new BadRequestException(
        'Entry price must be greater than zero',
      );
    }

    if (
      input.quantity.lte(0)
    ) {
      throw new BadRequestException(
        'Quantity must be greater than zero',
      );
    }

    if (
      input.contractMultiplier.lte(0)
    ) {
      throw new BadRequestException(
        'Contract multiplier must be greater than zero',
      );
    }

    const entryTime =
      new Date(input.entryTime);

    if (
      Number.isNaN(
        entryTime.getTime(),
      )
    ) {
      throw new BadRequestException(
        'Invalid entry time',
      );
    }

    if (
      input.stopLoss !== null &&
      input.stopLoss.lte(0)
    ) {
      throw new BadRequestException(
        'Stop loss must be greater than zero',
      );
    }

    if (
      input.takeProfit !== null &&
      input.takeProfit.lte(0)
    ) {
      throw new BadRequestException(
        'Take profit must be greater than zero',
      );
    }

    if (
      input.direction === 'LONG' &&
      input.stopLoss !== null &&
      input.stopLoss.gte(
        input.entryPrice,
      )
    ) {
      throw new BadRequestException(
        'For LONG trades, stop loss must be less than entry price',
      );
    }

    if (
      input.direction === 'LONG' &&
      input.takeProfit !== null &&
      input.takeProfit.lte(
        input.entryPrice,
      )
    ) {
      throw new BadRequestException(
        'For LONG trades, take profit must be greater than entry price',
      );
    }

    if (
      input.direction === 'SHORT' &&
      input.stopLoss !== null &&
      input.stopLoss.lte(
        input.entryPrice,
      )
    ) {
      throw new BadRequestException(
        'For SHORT trades, stop loss must be greater than entry price',
      );
    }

    if (
      input.direction === 'SHORT' &&
      input.takeProfit !== null &&
      input.takeProfit.gte(
        input.entryPrice,
      )
    ) {
      throw new BadRequestException(
        'For SHORT trades, take profit must be less than entry price',
      );
    }
  }

  // ============================================================
  // RELATED ENTITY OWNERSHIP
  // ============================================================

  private async validateRelatedEntities(
    userId: string,
    setupId?: string,
    sessionId?: string,
    psychologyId?: string,
  ): Promise<void> {
    if (setupId) {
      const setup =
        await this.prisma.setup.findFirst({
          where: {
            id: setupId,
            userId,
          },
        });

      if (!setup) {
        throw new NotFoundException(
          'Setup not found',
        );
      }
    }

    if (sessionId) {
      const session =
        await this.prisma.session.findFirst({
          where: {
            id: sessionId,
            userId,
          },
        });

      if (!session) {
        throw new NotFoundException(
          'Session not found',
        );
      }
    }

    if (psychologyId) {
      const psychology =
        await this.prisma.psychology.findFirst({
          where: {
            id: psychologyId,
            userId,
          },
        });

      if (!psychology) {
        throw new NotFoundException(
          'Psychology entry not found',
        );
      }
    }
  }
}