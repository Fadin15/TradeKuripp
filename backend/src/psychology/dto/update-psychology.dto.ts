import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { PsychologyType } from '../../generated/prisma/enums';

export class UpdatePsychologyDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsEnum(PsychologyType)
  type?: PsychologyType;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}