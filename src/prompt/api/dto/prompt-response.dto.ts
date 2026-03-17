import type {
  ModelProvider,
  PromptMessage,
} from '../../ports/prompt.repository';

export class PromptResponseDto {
  id: number;
  purpose: string;
  instruction: string | null;
  priority: number;
  domain: string;
  stop: string[];
  model: string;
  temperature: number;
  presencePenalty: number;
  maxTokens: number;
  frequencyPenalty: number;
  topP: number;
  isDefault: boolean;
  categoryId: string;
  release: boolean;
  messages: PromptMessage[];
  modelProvider: ModelProvider;
}
