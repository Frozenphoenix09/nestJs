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

export class CreateMessageDto {
  @IsString()
  role: string;

  @IsString()
  content: string;
}

export class CreatePromptDto {
  @IsString()
  purpose: string;

  @IsString()
  @IsOptional()
  instruction?: string;

  @IsNumber()
  priority: number;

  @IsString()
  domain: string;

  @IsString({ each: true })
  stop: string[];

  @IsString()
  model: string;

  @IsNumber()
  temperature: number;

  @IsNumber()
  presencePenalty: number;

  @IsNumber()
  maxTokens: number;

  @IsNumber()
  frequencyPenalty: number;

  @IsNumber()
  topP: number;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @IsString()
  categoryId: string;

  @IsBoolean()
  @IsOptional()
  release?: boolean;

  @ValidateNested({ each: true })
  @Type(() => CreateMessageDto)
  messages: CreateMessageDto[];

  @IsEnum(ModelProvider)
  @IsOptional()
  modelProvider?: ModelProvider;
}
