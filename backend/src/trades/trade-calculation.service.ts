import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';

export interface TradeCalculationInput {
  direction: 'LONG' | 'SHORT';
  entryPrice: Prisma.Decimal;
  exitPrice: Prisma.Decimal;
  quantity: Prisma.Decimal;
  contractMultiplier: Prisma.Decimal;
  stopLoss: Prisma.Decimal | null;
  fees: Prisma.Decimal;
}

export interface TradeCalculationResult {
  grossPnl: Prisma.Decimal;
  pnl: Prisma.Decimal;
  riskAmount: Prisma.Decimal | null;
  rMultiple: Prisma.Decimal | null;
  outcome: 'WIN' | 'LOSS' | 'BREAKEVEN';
}

@Injectable()
export class TradeCalculationService {
  /**
   * Calculates all derived values for a closed trade.
   *
   * All financial calculations use Prisma.Decimal.
   * JavaScript number arithmetic is intentionally avoided.
   */
  calculate(
    input: TradeCalculationInput,
  ): TradeCalculationResult {
    this.validateInput(input);

    const {
      direction,
      entryPrice,
      exitPrice,
      quantity,
      contractMultiplier,
      stopLoss,
      fees,
    } = input;

    const priceDifference =
      direction === 'LONG'
        ? exitPrice.minus(entryPrice)
        : entryPrice.minus(exitPrice);

    const grossPnl = priceDifference
      .times(quantity)
      .times(contractMultiplier);

    const pnl = grossPnl.minus(fees);

    let riskAmount: Prisma.Decimal | null = null;
    let rMultiple: Prisma.Decimal | null = null;

    if (stopLoss !== null) {
      riskAmount = entryPrice
        .minus(stopLoss)
        .abs()
        .times(quantity)
        .times(contractMultiplier);

      if (riskAmount.gt(0)) {
        rMultiple = pnl.div(riskAmount);
      }
    }

    const outcome = this.calculateOutcome(pnl);

    return {
      grossPnl,
      pnl,
      riskAmount,
      rMultiple,
      outcome,
    };
  }

  /**
   * Validates the numerical inputs required to calculate
   * a closed trade.
   */
  private validateInput(
    input: TradeCalculationInput,
  ): void {
    const values = [input.entryPrice, input.exitPrice, input.quantity,
      input.contractMultiplier, input.fees, input.stopLoss];
    if (values.some((value) => value !== null && !value.isFinite())) {
      throw new BadRequestException('Trade values must be finite');
    }

    if (
      input.direction !== 'LONG' &&
      input.direction !== 'SHORT'
    ) {
      throw new BadRequestException(
        'Trade direction must be LONG or SHORT',
      );
    }

    if (input.entryPrice.lte(0)) {
      throw new BadRequestException(
        'Entry price must be greater than zero',
      );
    }

    if (input.exitPrice.lte(0)) {
      throw new BadRequestException(
        'Exit price must be greater than zero',
      );
    }

    if (input.quantity.lte(0)) {
      throw new BadRequestException(
        'Quantity must be greater than zero',
      );
    }

    if (input.contractMultiplier.lte(0)) {
      throw new BadRequestException(
        'Contract multiplier must be greater than zero',
      );
    }

    if (input.fees.lt(0)) {
      throw new BadRequestException(
        'Fees cannot be negative',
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
      input.stopLoss !== null &&
      input.direction === 'LONG' &&
      input.stopLoss.gte(input.entryPrice)
    ) {
      throw new BadRequestException(
        'For LONG trades, stop loss must be less than entry price',
      );
    }

    if (
      input.stopLoss !== null &&
      input.direction === 'SHORT' &&
      input.stopLoss.lte(input.entryPrice)
    ) {
      throw new BadRequestException(
        'For SHORT trades, stop loss must be greater than entry price',
      );
    }
  }

  private calculateOutcome(
    pnl: Prisma.Decimal,
  ): 'WIN' | 'LOSS' | 'BREAKEVEN' {
    if (pnl.gt(0)) {
      return 'WIN';
    }

    if (pnl.lt(0)) {
      return 'LOSS';
    }

    return 'BREAKEVEN';
  }
}