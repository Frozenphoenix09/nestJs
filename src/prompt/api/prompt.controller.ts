import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/adapters/passport/guards/jwt.guard';
import { PositiveIntPipe } from '../../common/pipes/positive-int.pipe';
import { PromptService } from '../application/prompt.service';
import type { PromptModel } from '../ports/prompt.repository';
import { CreatePromptDto } from './dto/create-prompt.dto';
import { PromptResponseDto } from './dto/prompt-response.dto';
import { UpdatePromptDto } from './dto/update-prompt.dto';

function toPromptResponse(p: PromptModel): PromptResponseDto {
  return {
    id: p.id,
    purpose: p.purpose,
    instruction: p.instruction,
    priority: p.priority,
    domain: p.domain,
    stop: p.stop,
    model: p.model,
    temperature: p.temperature,
    presencePenalty: p.presencePenalty,
    maxTokens: p.maxTokens,
    frequencyPenalty: p.frequencyPenalty,
    topP: p.topP,
    isDefault: p.isDefault,
    categoryId: p.categoryId,
    release: p.release,
    messages: p.messages,
    modelProvider: p.modelProvider,
  };
}

@UseGuards(JwtAuthGuard)
@Controller('prompt')
export class PromptController {
  constructor(private readonly promptService: PromptService) {}

  @Post()
  async create(@Body() body: CreatePromptDto): Promise<PromptResponseDto> {
    const prompt = await this.promptService.create(body);
    return toPromptResponse(prompt);
  }

  @Get()
  async findAll(): Promise<PromptResponseDto[]> {
    const prompts = await this.promptService.findAll();
    return prompts.map(toPromptResponse);
  }

  @Get(':id')
  async findOne(
    @Param('id', PositiveIntPipe) id: number,
  ): Promise<PromptResponseDto> {
    const prompt = await this.promptService.findOne(id);
    return toPromptResponse(prompt);
  }

  @Patch(':id')
  async update(
    @Param('id', PositiveIntPipe) id: number,
    @Body() body: UpdatePromptDto,
  ): Promise<PromptResponseDto> {
    const prompt = await this.promptService.update(id, body);
    return toPromptResponse(prompt);
  }

  @Delete(':id')
  remove(@Param('id', PositiveIntPipe) id: number): Promise<void> {
    return this.promptService.remove(id);
  }
}
