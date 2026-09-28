import {
  IsDateString,
  IsNumberString,
  IsOptional,
} from 'class-validator';

export class CloseTradeDto {
  @IsNumberString()
  exitPrice!: string;

  @IsDateString()
  exitTime!: string;

  @IsOptional()
  @IsNumberString()
  fees?: string;
}