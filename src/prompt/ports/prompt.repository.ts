export type PromptId = number;

export enum ModelProvider {
  OPENAI = 'OpenAI',
  ANTHROPIC = 'Anthropic',
  GEMINI = 'Gemini',
}

export type PromptMessage = {
  role: string;
  content: string;
};

export type PromptModel = {
  id: PromptId;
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
};

export type CreatePromptInput = {
  purpose: string;
  instruction?: string;
  priority: number;
  domain: string;
  stop: string[];
  model: string;
  temperature: number;
  presencePenalty: number;
  maxTokens: number;
  frequencyPenalty: number;
  topP: number;
  isDefault?: boolean;
  categoryId: string;
  release?: boolean;
  messages: PromptMessage[];
  modelProvider?: ModelProvider;
};

export type UpdatePromptInput = Partial<CreatePromptInput>;

export interface PromptRepository {
  createPrompt(data: CreatePromptInput): Promise<PromptModel>;
  findAll(): Promise<PromptModel[]>;
  getById(id: PromptId): Promise<PromptModel | null>;
  updatePrompt(id: PromptId, patch: UpdatePromptInput): Promise<PromptModel>;
  deletePrompt(id: PromptId): Promise<void>;
}

export const PROMPT_REPOSITORY = Symbol('PROMPT_REPOSITORY');
