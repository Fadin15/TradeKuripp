import {
  IsInt,
  IsMimeType,
  IsOptional,
  IsString,
  Max,
  MaxLength,
} from 'class-validator';

export class CreateScreenshotDto {
  @IsString()
  @MaxLength(255)
  filename!: string;

  @IsMimeType()
  mimeType!: string;

  @IsInt()
  @Max(20 * 1024 * 1024)
  size!: number;

  @IsString()
  @MaxLength(500)
  storageKey!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  url?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  caption?: string;
}