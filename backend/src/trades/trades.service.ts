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

@Injectable()
export class TradesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateTradeDto) {
    // 1. Verify that the account belongs to the logged-in user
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

    const entryPrice = new Prisma.Decimal(dto.entryPrice);
    const quantity = new Prisma.Decimal(dto.quantity);
    const contractMultiplier = new Prisma.Decimal(dto.contractMultiplier ?? 1);

    const stopLoss = dto.stopLoss !== undefined ? new Prisma.Decimal(dto.stopLoss) : null;
    const takeProfit = dto.takeProfit !== undefined ? new Prisma.Decimal(dto.takeProfit) : null;

    if (stopLoss !== null && stopLoss.lte(0)) {
      throw new BadRequestException(
        'Stop loss must be greater than zero',
      );
    }

    if (takeProfit !== null && takeProfit.lte(0)) {
      throw new BadRequestException(
        'Take profit must be greater than zero',
      );
    }


    if (entryPrice.lte(0)) {
      throw new BadRequestException(
        'Entry price must be greater than zero',
      );
    }

    if (quantity.lte(0)) {
      throw new BadRequestException(
        'Quantity must be greater than zero',
      );
    }

    if (contractMultiplier.lte(0)) {
      throw new BadRequestException(
        'Contract multiplier must be greater than zero',
      );
    }

    if (
         dto.direction === 'LONG' &&
          stopLoss !== null &&
          stopLoss.gte(entryPrice))
          {
            throw new BadRequestException(
              'For LONG trades, stop loss must be less than entry price',
            );
}
if (
  dto.direction === 'LONG' &&
  takeProfit !== null &&
  takeProfit.lte(entryPrice)
) {
  throw new BadRequestException(
    'For LONG trades, take profit must be greater than entry price',
  );
}

if (
  dto.direction === 'SHORT' &&
  stopLoss !== null &&
  stopLoss.lte(entryPrice)
) {
  throw new BadRequestException(
    'For SHORT trades, stop loss must be greater than entry price',
  );
}

if (
  dto.direction === 'SHORT' &&
  takeProfit !== null &&
  takeProfit.gte(entryPrice)
) {
  throw new BadRequestException(
    'For SHORT trades, take profit must be less than entry price',
  );
}

if (dto.setupId) {
  const setup = await this.prisma.setup.findFirst({
    where: {
      id: dto.setupId,
      userId,
    },
  });

  if (!setup) {
    throw new NotFoundException(
      'Setup not found',
    );
  }
}

    // 2. Create the trade
    const trade = await this.prisma.trade.create({
      data: {
        accountId: account.id,
        symbol: dto.symbol.toUpperCase(),
        direction: dto.direction,
        status: 'OPEN',

        entryPrice,
        quantity,
        contractMultiplier,

        entryTime: new Date(dto.entryTime),

        stopLoss,
        takeProfit,

        setupId: dto.setupId ?? null,
        sessionId: dto.sessionId ?? null,
        psychologyId: dto.psychologyId ?? null,

        notes: dto.notes ?? null,

        importSource: 'MANUAL',
      },
    });

    return trade;
  }

  async findAll(userId: string, query: TradeQueryDto) {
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

  const where = {
    account: {
      userId,
      ...(accountId ? { id: accountId } : {}),
    },

    ...(symbol
      ? {
          symbol: {
            equals: symbol.trim().toUpperCase(),
          },
        }
      : {}),

    ...(direction ? { direction } : {}),
    ...(outcome ? { outcome } : {}),
    ...(setupId ? { setupId } : {}),
    ...(sessionId ? { sessionId } : {}),

    ...(startDate || endDate
      ? {
          entryTime: {
            ...(startDate ? { gte: new Date(startDate) } : {}),
            ...(endDate ? { lte: new Date(endDate) } : {}),
          },
        }
      : {}),
  };

  const skip = (page - 1) * limit;

  const [trades, total] = await this.prisma.$transaction([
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
      take: limit,
    }),

    this.prisma.trade.count({
      where,
    }),
  ]);

  return {
    data: trades,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

  async findOne(userId: string, id: string) {
  const trade = await this.prisma.trade.findFirst({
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
    throw new NotFoundException('Trade not found');
  }

  return trade;
}

  async close(
    userId: string,
    tradeId: string,
    dto: CloseTradeDto, 
  ){
    const trade = await this.prisma.trade.findFirst({
      where: {
        id: tradeId,
        account: {
          userId,
        },
      },
    });

    if (!trade) {
      throw new NotFoundException('Trade not found');
    }
    
    if (trade.status !== 'OPEN') {
      throw new BadRequestException('Trade is already closed');
    } 

    const exitTime = new Date(dto.exitTime);

    if(exitTime <= trade.entryTime){
      throw new BadRequestException('Exit time must be after entry time');
    }

    const exitPrice = new Prisma.Decimal(dto.exitPrice);
    const fees = new Prisma.Decimal(dto.fees ?? 0);

    if(exitPrice.lte(0)){
      throw new BadRequestException('Exit price must be greater than 0'); 
    }
    
    if (fees.lt(0)) {
      throw new BadRequestException('Fees cannot be negative');
    }

    const qauntity = trade.quantity;
    const contractMultiplier = trade.contractMultiplier;

    let grossPnl: Prisma.Decimal;

    if(trade.direction === 'LONG'){
      grossPnl = exitPrice.minus(trade.entryPrice).times(qauntity).times(contractMultiplier);
    } else {
      grossPnl = trade.entryPrice.minus(exitPrice).times(qauntity).times(contractMultiplier);
    }

    const pnl = grossPnl.minus(fees);

    let riskAmount: Prisma.Decimal | null = null;
    let rMultiple: Prisma.Decimal | null = null;

    if (trade.stopLoss !== null) {
      riskAmount = trade.entryPrice.minus(trade.stopLoss).abs().times(qauntity).times(contractMultiplier);

      if(riskAmount.gt(0)){
        rMultiple = pnl.div(riskAmount);
      }
    }

    let outcome: 'WIN' | 'LOSS' | 'BREAKEVEN';

    if (pnl.gt(0)) {
      outcome = 'WIN';
    } else if (pnl.lt(0)) {
      outcome = 'LOSS';
    } else {
      outcome = 'BREAKEVEN';
    }

    return this.prisma.trade.update({
      where: {
        id: tradeId,
      },
      data: {
        status: 'CLOSED',
        exitTime,
        exitPrice,
        fees,
        pnl,
        riskAmount,
        rMultiple,
        outcome,
      },
    });   
  }

  async remove(userId: string, tradeId: string) {
  const trade = await this.prisma.trade.findFirst({
    where: {
      id: tradeId,
      account: {
        userId,
      },
    },
  });

  if (!trade) {
    throw new NotFoundException('Trade not found');
  }

  await this.prisma.trade.delete({
    where: {
      id: tradeId,
    },
  });

  return {
    message: 'Trade deleted successfully',
    id: tradeId,
  };
}
}