import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateExamGradingDto {
  @IsNumber()
  examId: number;

  @IsNumber()
  promptId: number;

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
