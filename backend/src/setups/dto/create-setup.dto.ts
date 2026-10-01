import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateSetupDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;
}