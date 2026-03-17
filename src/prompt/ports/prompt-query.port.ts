import type {
  ModelProvider,
  PromptId,
  PromptMessage,
} from './prompt.repository';

export type PromptForGrading = {
  id: PromptId;
  messages: PromptMessage[];
  modelProvider: ModelProvider;
  model: string;
  temperature: number;
  maxTokens: number;
  topP: number;
  presencePenalty: number;
  frequencyPenalty: number;
};

export interface PromptQueryPort {
  getPromptForGrading(id: PromptId): Promise<PromptForGrading>;
}

export const PROMPT_QUERY_PORT = Symbol('PROMPT_QUERY_PORT');
