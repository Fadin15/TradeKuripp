import {
  IsEnum,
  IsNumberString,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { AccountType } from '../../generated/prisma/enums';

export class CreateAccountDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsEnum(AccountType)
  accountType!: AccountType;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;

  @IsNumberString()
  initialBalance!: string;

  @IsOptional()
  @IsNumberString()
  accountSize?: string;

  @IsOptional()
  @IsString()
  propFirmId?: string;
}