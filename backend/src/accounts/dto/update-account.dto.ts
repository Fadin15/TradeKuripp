import {
  IsEnum,IsNumberString,IsOptional,IsString,MaxLength,
} from 'class-validator';
import { AccountType } from '../../generated/prisma/enums';

export class UpdateAccountDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsEnum(AccountType)
  accountType?: AccountType;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;

  @IsOptional()
  @IsNumberString()
  accountSize?: string;
}