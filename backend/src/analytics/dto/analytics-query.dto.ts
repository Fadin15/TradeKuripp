import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

import {
  TradeDirection,
  TradeOutcome,
} from '../../generated/prisma/enums';

export class AnalyticsQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by trading account ID',
  })
  @IsOptional()
  @IsString()
  accountId?: string;

  @ApiPropertyOptional({
    description: 'Filter by trading symbol',
    example: 'NQ',
  })
  @IsOptional()
  @IsString()
  symbol?: string;

  @ApiPropertyOptional({
    enum: TradeDirection,
    description: 'Filter by trade direction',
  })
  @IsOptional()
  @IsEnum(TradeDirection)
  direction?: TradeDirection;

  @ApiPropertyOptional({
    enum: TradeOutcome,
    description: 'Filter by trade outcome',
  })
  @IsOptional()
  @IsEnum(TradeOutcome)
  outcome?: TradeOutcome;

  @ApiPropertyOptional({
    description: 'Filter by setup ID',
  })
  @IsOptional()
  @IsString()
  setupId?: string;

  @ApiPropertyOptional({
    description: 'Filter by session ID',
  })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiPropertyOptional({
    description: 'Start date for analytics',
    example: '2026-09-01',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for analytics',
    example: '2026-09-30',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}