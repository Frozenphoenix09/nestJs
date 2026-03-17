import { IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateExamGradingDto {
  @IsNumber()
  @IsOptional()
  examId?: number;

  @IsNumber()
  @IsOptional()
  promptId?: number;

  @IsNumber()
  @IsOptional()
  score?: number;

  @IsString()
  @IsOptional()
  evaluation?: string;

  @IsString()
  @IsOptional()
  gradedBy?: string;

  @IsString()
  @IsOptional()
  status?: string;
}
