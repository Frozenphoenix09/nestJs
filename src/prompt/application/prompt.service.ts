import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type {
  PromptForGrading,
  PromptQueryPort,
} from '../ports/prompt-query.port';
import {
  PROMPT_REPOSITORY,
  type CreatePromptInput,
  type PromptId,
  type PromptModel,
  type PromptRepository,
  type UpdatePromptInput,
} from '../ports/prompt.repository';

@Injectable()
export class PromptService implements PromptQueryPort {
  constructor(
    @Inject(PROMPT_REPOSITORY)
    private readonly promptRepository: PromptRepository,
  ) {}

  async getPromptForGrading(id: PromptId): Promise<PromptForGrading> {
    const prompt = await this.findOne(id);
    return {
      id: prompt.id,
      messages: prompt.messages,
      modelProvider: prompt.modelProvider,
      model: prompt.model,
      temperature: prompt.temperature,
      maxTokens: prompt.maxTokens,
      topP: prompt.topP,
      presencePenalty: prompt.presencePenalty,
      frequencyPenalty: prompt.frequencyPenalty,
    };
  }

  create(input: CreatePromptInput): Promise<PromptModel> {
    return this.promptRepository.createPrompt(input);
  }

  findAll(): Promise<PromptModel[]> {
    return this.promptRepository.findAll();
  }

  async findOne(id: PromptId): Promise<PromptModel> {
    const prompt = await this.promptRepository.getById(id);
    if (!prompt) throw new NotFoundException(`Prompt with ID ${id} not found`);
    return prompt;
  }

  update(id: PromptId, patch: UpdatePromptInput): Promise<PromptModel> {
    return this.promptRepository.updatePrompt(id, patch);
  }

  remove(id: PromptId): Promise<void> {
    return this.promptRepository.deletePrompt(id);
  }
}
