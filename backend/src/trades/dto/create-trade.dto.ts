import {
  IsDateString,
  IsEnum,
  IsNumberString,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { TradeDirection } from '../../generated/prisma/enums';

export class CreateTradeDto {
  @IsString()
  accountId!: string;

  @IsString()
  @MaxLength(50)
  symbol!: string;

  @IsEnum(TradeDirection)
  direction!: TradeDirection;

  @IsNumberString()
  entryPrice!: string;

  @IsNumberString()
  quantity!: string;

  @IsOptional()
  @IsNumberString()
  contractMultiplier?: string;

  @IsDateString()
  entryTime!: string;

  @IsOptional()
  @IsNumberString()
  stopLoss?: string;

  @IsOptional()
  @IsNumberString()
  takeProfit?: string;

  @IsOptional()
  @IsString()
  setupId?: string;

  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsString()
  psychologyId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  notes?: string;
}