import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateJournalDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  moodBefore?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  moodAfter?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  notes?: string;
}