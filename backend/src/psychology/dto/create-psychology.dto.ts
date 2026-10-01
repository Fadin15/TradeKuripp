import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { PsychologyType } from '../../generated/prisma/enums';

export class CreatePsychologyDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsEnum(PsychologyType)
  type!: PsychologyType;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}