import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../../../common/database/typeorm/base.repository';
import type {
  CreatePromptInput,
  PromptId,
  PromptModel,
  PromptRepository,
  UpdatePromptInput,
} from '../../ports/prompt.repository';
import { Prompt } from './prompt.entity';

@Injectable()
export class TypeOrmPromptRepository
  extends BaseRepository<Prompt, PromptId>
  implements PromptRepository
{
  constructor(@InjectRepository(Prompt) repo: Repository<Prompt>) {
    super(repo);
  }

  private toModel(e: Prompt): PromptModel {
    return {
      id: e.id,
      purpose: e.purpose,
      instruction: e.instruction,
      priority: e.priority,
      domain: e.domain,
      stop: e.stop,
      model: e.model,
      temperature: e.temperature,
      presencePenalty: e.presencePenalty,
      maxTokens: e.maxTokens,
      frequencyPenalty: e.frequencyPenalty,
      topP: e.topP,
      isDefault: e.isDefault,
      categoryId: e.categoryId,
      release: e.release,
      messages: e.messages,
      modelProvider: e.modelProvider,
    };
  }

  async createPrompt(data: CreatePromptInput): Promise<PromptModel> {
    const entity = super.create({
      purpose: data.purpose,
      instruction: data.instruction ?? null,
      priority: data.priority,
      domain: data.domain,
      stop: data.stop,
      model: data.model,
      temperature: data.temperature,
      presencePenalty: data.presencePenalty,
      maxTokens: data.maxTokens,
      frequencyPenalty: data.frequencyPenalty,
      topP: data.topP,
      isDefault: data.isDefault ?? false,
      categoryId: data.categoryId,
      release: data.release ?? false,
      messages: data.messages,
      modelProvider: data.modelProvider,
    });
    const saved = await super.save(entity);
    return this.toModel(saved);
  }

  async findAll(): Promise<PromptModel[]> {
    const items = await super.find({ order: { id: 'DESC' } });
    return items.map((i) => this.toModel(i));
  }

  async getById(id: PromptId): Promise<PromptModel | null> {
    const found = await super.findById(id);
    return found ? this.toModel(found) : null;
  }

  async updatePrompt(
    id: PromptId,
    patch: UpdatePromptInput,
  ): Promise<PromptModel> {
    await super.updateByIdPatch(id, {
      ...(patch.purpose !== undefined ? { purpose: patch.purpose } : {}),
      ...(patch.instruction !== undefined
        ? { instruction: patch.instruction ?? null }
        : {}),
      ...(patch.priority !== undefined ? { priority: patch.priority } : {}),
      ...(patch.domain !== undefined ? { domain: patch.domain } : {}),
      ...(patch.stop !== undefined ? { stop: patch.stop } : {}),
      ...(patch.model !== undefined ? { model: patch.model } : {}),
      ...(patch.temperature !== undefined
        ? { temperature: patch.temperature }
        : {}),
      ...(patch.presencePenalty !== undefined
        ? { presencePenalty: patch.presencePenalty }
        : {}),
      ...(patch.maxTokens !== undefined ? { maxTokens: patch.maxTokens } : {}),
      ...(patch.frequencyPenalty !== undefined
        ? { frequencyPenalty: patch.frequencyPenalty }
        : {}),
      ...(patch.topP !== undefined ? { topP: patch.topP } : {}),
      ...(patch.isDefault !== undefined ? { isDefault: patch.isDefault } : {}),
      ...(patch.categoryId !== undefined
        ? { categoryId: patch.categoryId }
        : {}),
      ...(patch.release !== undefined ? { release: patch.release } : {}),
      ...(patch.messages !== undefined ? { messages: patch.messages } : {}),
      ...(patch.modelProvider !== undefined
        ? { modelProvider: patch.modelProvider }
        : {}),
    });
    const updated = await super.findById(id);
    if (!updated) throw new NotFoundException(`Prompt with ID ${id} not found`);
    return this.toModel(updated);
  }

  async deletePrompt(id: PromptId): Promise<void> {
    await super.deleteById(id);
  }
}
