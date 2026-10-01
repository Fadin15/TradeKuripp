import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { MistakeCategory } from '../../generated/prisma/enums';

export class UpdateMistakeDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsEnum(MistakeCategory)
  category?: MistakeCategory;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}