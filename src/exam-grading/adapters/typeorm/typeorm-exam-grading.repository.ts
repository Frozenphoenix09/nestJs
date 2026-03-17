import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../../../common/database/typeorm/base.repository';
import type {
  CreateExamGradingInput,
  ExamGradingId,
  ExamGradingModel,
  ExamGradingRepository,
  UpdateExamGradingInput,
} from '../../ports/exam-grading.repository';
import { ExamGrading } from './exam-grading.entity';

@Injectable()
export class TypeOrmExamGradingRepository
  extends BaseRepository<ExamGrading, ExamGradingId>
  implements ExamGradingRepository
{
  constructor(@InjectRepository(ExamGrading) repo: Repository<ExamGrading>) {
    super(repo);
  }

  private toModel(e: ExamGrading): ExamGradingModel {
    return {
      id: e.id,
      examId: e.examId,
      promptId: e.promptId,
      score: e.score,
      evaluation: e.evaluation,
      gradedBy: e.gradedBy,
      status: e.status,
      createdAt: e.createdAt,
    };
  }

  async createGrading(data: CreateExamGradingInput): Promise<ExamGradingModel> {
    const entity = super.create({
      examId: data.examId,
      promptId: data.promptId,
      score: data.score ?? null,
      evaluation: data.evaluation ?? null,
      gradedBy: data.gradedBy ?? null,
      status: data.status ?? 'pending',
    });
    const saved = await super.save(entity);
    return this.toModel(saved);
  }

  async findAll(): Promise<ExamGradingModel[]> {
    const items = await super.find({ order: { id: 'DESC' } });
    return items.map((i) => this.toModel(i));
  }

  async getById(id: ExamGradingId): Promise<ExamGradingModel | null> {
    const found = await super.findById(id);
    return found ? this.toModel(found) : null;
  }

  async findByExamId(examId: number): Promise<ExamGradingModel[]> {
    const items = await super.findBy({ examId });
    return items.map((i) => this.toModel(i));
  }

  async findByPromptId(promptId: number): Promise<ExamGradingModel[]> {
    const items = await super.findBy({ promptId });
    return items.map((i) => this.toModel(i));
  }

  async findByExamAndPrompt(
    examId: number,
    promptId: number,
  ): Promise<ExamGradingModel | null> {
    const found = await super.findOneBy({ examId, promptId });
    return found ? this.toModel(found) : null;
  }

  async updateGrading(
    id: ExamGradingId,
    patch: UpdateExamGradingInput,
  ): Promise<ExamGradingModel> {
    await super.updateByIdPatch(id, {
      ...(patch.examId !== undefined ? { examId: patch.examId } : {}),
      ...(patch.promptId !== undefined ? { promptId: patch.promptId } : {}),
      ...(patch.score !== undefined ? { score: patch.score ?? null } : {}),
      ...(patch.evaluation !== undefined
        ? { evaluation: patch.evaluation ?? null }
        : {}),
      ...(patch.gradedBy !== undefined
        ? { gradedBy: patch.gradedBy ?? null }
        : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
    });
    const updated = await super.findById(id);
    if (!updated)
      throw new NotFoundException(`ExamGrading with ID ${id} not found`);
    return this.toModel(updated);
  }

  async deleteGrading(id: ExamGradingId): Promise<void> {
    await super.deleteById(id);
  }
}
