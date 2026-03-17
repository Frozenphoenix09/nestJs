import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateExamDto {
  @IsString()
  title: string;

  @IsString()
  content: string;

  @IsString()
  @IsOptional()
  subject?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  totalScore?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
