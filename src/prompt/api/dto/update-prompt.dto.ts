import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ModelProvider } from '../../ports/prompt.repository';

export class UpdateMessageDto {
  @IsString()
  role: string;

  @IsString()
  content: string;
}

export class UpdatePromptDto {
  @IsString()
  @IsOptional()
  purpose?: string;

  @IsString()
  @IsOptional()
  instruction?: string;

  @IsNumber()
  @IsOptional()
  priority?: number;

  @IsString()
  @IsOptional()
  domain?: string;

  @IsString({ each: true })
  @IsOptional()
  stop?: string[];

  @IsString()
  @IsOptional()
  model?: string;

  @IsNumber()
  @IsOptional()
  temperature?: number;

  @IsNumber()
  @IsOptional()
  presencePenalty?: number;

  @IsNumber()
  @IsOptional()
  maxTokens?: number;

  @IsNumber()
  @IsOptional()
  frequencyPenalty?: number;

  @IsNumber()
  @IsOptional()
  topP?: number;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @IsString()
  @IsOptional()
  categoryId?: string;

  @IsBoolean()
  @IsOptional()
  release?: boolean;

  @ValidateNested({ each: true })
  @Type(() => UpdateMessageDto)
  @IsOptional()
  messages?: UpdateMessageDto[];

  @IsEnum(ModelProvider)
  @IsOptional()
  modelProvider?: ModelProvider;
}
