import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { MistakeCategory } from '../../generated/prisma/enums';

export class CreateMistakeDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsEnum(MistakeCategory)
  category!: MistakeCategory;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}