import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateScreenshotDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  caption?: string;
}