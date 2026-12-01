import { BadRequestException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import {
  TradeCalculationInput,
  TradeCalculationService,
} from './trade-calculation.service';

describe('TradeCalculationService', () => {
  let service: TradeCalculationService;

  const decimal = (value: string | number) => new Prisma.Decimal(value);

  const baseInput = (
    overrides: Partial<TradeCalculationInput> = {},
  ): TradeCalculationInput => ({
    direction: 'LONG',
    entryPrice: decimal('100'),
    exitPrice: decimal('110'),
    quantity: decimal('2'),
    contractMultiplier: decimal('1'),
    stopLoss: decimal('95'),
    fees: decimal('0'),
    ...overrides,
  });

  beforeEach(() => {
    service = new TradeCalculationService();
  });

  it('rejects non-finite financial inputs', () => {
    for (const value of ['NaN', 'Infinity', '-Infinity']) {
      expect(() => service.calculate(baseInput({ entryPrice: decimal(value) })))
        .toThrow(BadRequestException);
    }
  });

  describe('LONG trades', () => {
    it('should calculate a profitable LONG trade', () => {
      const result = service.calculate(
        baseInput({
          entryPrice: decimal('100'),
          exitPrice: decimal('110'),
          quantity: decimal('2'),
          stopLoss: decimal('95'),
        }),
      );

      expect(result.grossPnl.toString()).toBe('20');
      expect(result.pnl.toString()).toBe('20');
      expect(result.riskAmount?.toString()).toBe('10');
      expect(result.rMultiple?.toString()).toBe('2');
      expect(result.outcome).toBe('WIN');
    });

    it('should calculate a losing LONG trade', () => {
      const result = service.calculate(
        baseInput({
          entryPrice: decimal('100'),
          exitPrice: decimal('90'),
          quantity: decimal('2'),
          stopLoss: decimal('95'),
        }),
      );

      expect(result.grossPnl.toString()).toBe('-20');
      expect(result.pnl.toString()).toBe('-20');
      expect(result.riskAmount?.toString()).toBe('10');
      expect(result.rMultiple?.toString()).toBe('-2');
      expect(result.outcome).toBe('LOSS');
    });

    it('should calculate a breakeven LONG trade', () => {
      const result = service.calculate(
        baseInput({
          entryPrice: decimal('100'),
          exitPrice: decimal('100'),
          quantity: decimal('2'),
          stopLoss: decimal('95'),
        }),
      );

      expect(result.grossPnl.toString()).toBe('0');
      expect(result.pnl.toString()).toBe('0');
      expect(result.riskAmount?.toString()).toBe('10');
      expect(result.rMultiple?.toString()).toBe('0');
      expect(result.outcome).toBe('BREAKEVEN');
    });
  });

  describe('SHORT trades', () => {
    it('should calculate a profitable SHORT trade', () => {
      const result = service.calculate(
        baseInput({
          direction: 'SHORT',
          entryPrice: decimal('100'),
          exitPrice: decimal('90'),
          quantity: decimal('2'),
          stopLoss: decimal('105'),
        }),
      );

      expect(result.grossPnl.toString()).toBe('20');
      expect(result.pnl.toString()).toBe('20');
      expect(result.riskAmount?.toString()).toBe('10');
      expect(result.rMultiple?.toString()).toBe('2');
      expect(result.outcome).toBe('WIN');
    });

    it('should calculate a losing SHORT trade', () => {
      const result = service.calculate(
        baseInput({
          direction: 'SHORT',
          entryPrice: decimal('100'),
          exitPrice: decimal('110'),
          quantity: decimal('2'),
          stopLoss: decimal('105'),
        }),
      );

      expect(result.grossPnl.toString()).toBe('-20');
      expect(result.pnl.toString()).toBe('-20');
      expect(result.riskAmount?.toString()).toBe('10');
      expect(result.rMultiple?.toString()).toBe('-2');
      expect(result.outcome).toBe('LOSS');
    });
  });

  describe('fees', () => {
    it('should subtract fees from gross P&L', () => {
      const result = service.calculate(
        baseInput({
          entryPrice: decimal('100'),
          exitPrice: decimal('110'),
          quantity: decimal('2'),
          stopLoss: decimal('95'),
          fees: decimal('3'),
        }),
      );

      expect(result.grossPnl.toString()).toBe('20');
      expect(result.pnl.toString()).toBe('17');
      expect(result.rMultiple?.toString()).toBe('1.7');
      expect(result.outcome).toBe('WIN');
    });

    it('should allow fees to turn a gross winner into a net loser', () => {
      const result = service.calculate(
        baseInput({
          entryPrice: decimal('100'),
          exitPrice: decimal('101'),
          quantity: decimal('1'),
          stopLoss: decimal('99'),
          fees: decimal('2'),
        }),
      );

      expect(result.grossPnl.toString()).toBe('1');
      expect(result.pnl.toString()).toBe('-1');
      expect(result.rMultiple?.toString()).toBe('-1');
      expect(result.outcome).toBe('LOSS');
    });
  });

  describe('contract multiplier', () => {
    it('should apply contract multiplier correctly', () => {
      const result = service.calculate(
        baseInput({
          entryPrice: decimal('100'),
          exitPrice: decimal('110'),
          quantity: decimal('2'),
          contractMultiplier: decimal('10'),
          stopLoss: decimal('95'),
        }),
      );

      expect(result.grossPnl.toString()).toBe('200');
      expect(result.pnl.toString()).toBe('200');
      expect(result.riskAmount?.toString()).toBe('100');
      expect(result.rMultiple?.toString()).toBe('2');
      expect(result.outcome).toBe('WIN');
    });
  });

  describe('without stop loss', () => {
    it('should calculate P&L but leave risk and R-multiple null', () => {
      const result = service.calculate(
        baseInput({
          entryPrice: decimal('100'),
          exitPrice: decimal('110'),
          quantity: decimal('2'),
          stopLoss: null,
        }),
      );

      expect(result.grossPnl.toString()).toBe('20');
      expect(result.pnl.toString()).toBe('20');
      expect(result.riskAmount).toBeNull();
      expect(result.rMultiple).toBeNull();
      expect(result.outcome).toBe('WIN');
    });
  });

  describe('validation', () => {
    it('should reject zero entry price', () => {
      expect(() =>
        service.calculate(
          baseInput({
            entryPrice: decimal('0'),
          }),
        ),
      ).toThrow(BadRequestException);
    });

    it('should reject zero exit price', () => {
      expect(() =>
        service.calculate(
          baseInput({
            exitPrice: decimal('0'),
          }),
        ),
      ).toThrow(BadRequestException);
    });

    it('should reject zero quantity', () => {
      expect(() =>
        service.calculate(
          baseInput({
            quantity: decimal('0'),
          }),
        ),
      ).toThrow(BadRequestException);
    });

    it('should reject zero contract multiplier', () => {
      expect(() =>
        service.calculate(
          baseInput({
            contractMultiplier: decimal('0'),
          }),
        ),
      ).toThrow(BadRequestException);
    });

    it('should reject negative fees', () => {
      expect(() =>
        service.calculate(
          baseInput({
            fees: decimal('-1'),
          }),
        ),
      ).toThrow(BadRequestException);
    });

    it('should reject invalid LONG stop loss', () => {
      expect(() =>
        service.calculate(
          baseInput({
            direction: 'LONG',
            entryPrice: decimal('100'),
            stopLoss: decimal('105'),
          }),
        ),
      ).toThrow(BadRequestException);
    });

    it('should reject invalid SHORT stop loss', () => {
      expect(() =>
        service.calculate(
          baseInput({
            direction: 'SHORT',
            entryPrice: decimal('100'),
            stopLoss: decimal('95'),
          }),
        ),
      ).toThrow(BadRequestException);
    });
  });

  describe('decimal precision', () => {
    it('should preserve decimal financial calculations', () => {
      const result = service.calculate(
        baseInput({
          direction: 'LONG',
          entryPrice: decimal('2345.67'),
          exitPrice: decimal('2367.89'),
          quantity: decimal('1.25'),
          contractMultiplier: decimal('1.5'),
          stopLoss: decimal('2323.45'),
          fees: decimal('2.75'),
        }),
      );

      expect(result.grossPnl.toFixed(8)).toBe('41.66250000');

      expect(result.pnl.toFixed(8)).toBe('38.91250000');

      expect(result.riskAmount?.toFixed(8)).toBe(
        '41.66250000',
      );

      expect(result.rMultiple?.toFixed(8)).toBe(
        '0.93399340',
      );

      expect(result.outcome).toBe('WIN');
    });
  });
});