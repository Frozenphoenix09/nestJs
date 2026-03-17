import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import {
  EXAM_QUERY_PORT,
  type ExamQueryPort,
} from '../../exam/ports/exam-query.port';
import {
  PROMPT_QUERY_PORT,
  type PromptQueryPort,
} from '../../prompt/ports/prompt-query.port';
import type {
  AiGradingService,
  ModelConfig,
} from '../ports/ai-grading.service';
import {
  EXAM_GRADING_REPOSITORY,
  type CreateExamGradingInput,
  type ExamGradingId,
  type ExamGradingModel,
  type ExamGradingRepository,
  type UpdateExamGradingInput,
} from '../ports/exam-grading.repository';

@Injectable()
export class ExamGradingService {
  constructor(
    @Inject(EXAM_GRADING_REPOSITORY)
    private readonly examGradingRepository: ExamGradingRepository,
    @Inject(EXAM_QUERY_PORT)
    private readonly examQuery: ExamQueryPort,
    @Inject(PROMPT_QUERY_PORT)
    private readonly promptQuery: PromptQueryPort,
    private readonly moduleRef: ModuleRef,
  ) {}

  create(input: CreateExamGradingInput): Promise<ExamGradingModel> {
    return this.examGradingRepository.createGrading(input);
  }

  findAll(): Promise<ExamGradingModel[]> {
    return this.examGradingRepository.findAll();
  }

  async findOne(id: ExamGradingId): Promise<ExamGradingModel> {
    const grading = await this.examGradingRepository.getById(id);
    if (!grading)
      throw new NotFoundException(`ExamGrading with ID ${id} not found`);
    return grading;
  }

  findByExamId(examId: number): Promise<ExamGradingModel[]> {
    return this.examGradingRepository.findByExamId(examId);
  }

  findByPromptId(promptId: number): Promise<ExamGradingModel[]> {
    return this.examGradingRepository.findByPromptId(promptId);
  }

  async gradeExam(examId: number, promptId: number): Promise<ExamGradingModel> {
    const exam = await this.examQuery.getExamForGrading(examId);
    const prompt = await this.promptQuery.getPromptForGrading(promptId);

    const aiService = this.moduleRef.get<AiGradingService>(
      prompt.modelProvider,
      {
        strict: false,
      },
    );
    if (!aiService)
      throw new NotFoundException(
        `AI service not found for ${prompt.modelProvider}`,
      );

    const modelConfig: ModelConfig = {
      model: prompt.model,
      temperature: prompt.temperature,
      maxTokens: prompt.maxTokens,
      topP: prompt.topP,
      presencePenalty: prompt.presencePenalty,
      frequencyPenalty: prompt.frequencyPenalty,
    };

    const result = await aiService.grade(
      exam.content,
      prompt.messages,
      modelConfig,
    );

    const evaluationParts = [
      result.feedback.headline,
      ...(result.feedback.details.length > 0
        ? ['Chi tiết:', ...result.feedback.details.map((d) => `- ${d}`)]
        : []),
      ...(result.feedback.suggestions.length > 0
        ? [
            'Gợi ý cải thiện:',
            ...result.feedback.suggestions.map((s) => `- ${s}`),
          ]
        : []),
      `meta: provider=${result.provenance.provider}, model=${result.provenance.model}`,
    ];

    return this.examGradingRepository.createGrading({
      examId,
      promptId,
      score: result.numericScore,
      evaluation: evaluationParts.join('\n'),
      gradedBy: result.provenance.provider,
      status: 'completed',
    });
  }

  update(
    id: ExamGradingId,
    patch: UpdateExamGradingInput,
  ): Promise<ExamGradingModel> {
    return this.examGradingRepository.updateGrading(id, patch);
  }

  remove(id: ExamGradingId): Promise<void> {
    return this.examGradingRepository.deleteGrading(id);
  }
}
