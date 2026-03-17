import type { PromptMessage } from '../../prompt/ports/prompt.repository';

export type GradingResult = {
  numericScore: number;
  feedback: {
    headline: string;
    details: string[];
    suggestions: string[];
  };
  provenance: {
    provider: string;
    model: string;
  };
};

export type ModelConfig = {
  model: string;
  temperature: number;
  maxTokens: number;
  topP: number;
  presencePenalty: number;
  frequencyPenalty: number;
};

export interface AiGradingService {
  grade(
    examContent: string,
    promptMessages: PromptMessage[],
    modelConfig: ModelConfig,
  ): Promise<GradingResult>;
}
