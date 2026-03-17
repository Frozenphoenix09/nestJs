import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../../../common/database/typeorm/base.repository';
import type {
  CreateExamInput,
  ExamId,
  ExamModel,
  ExamRepository,
  UpdateExamInput,
} from '../../ports/exam.repository';
import { Exam } from './exam.entity';

@Injectable()
export class TypeOrmExamRepository
  extends BaseRepository<Exam, ExamId>
  implements ExamRepository
{
  constructor(@InjectRepository(Exam) repo: Repository<Exam>) {
    super(repo);
  }

  private toModel(e: Exam): ExamModel {
    return {
      id: e.id,
      title: e.title,
      content: e.content,
      subject: e.subject,
      description: e.description,
      totalScore: e.totalScore,
      isActive: e.isActive,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    };
  }

  async createExam(data: CreateExamInput): Promise<ExamModel> {
    const entity = super.create({
      title: data.title,
      content: data.content,
      subject: data.subject ?? null,
      description: data.description ?? null,
      totalScore: data.totalScore ?? 0,
      isActive: data.isActive ?? true,
    });
    const saved = await super.save(entity);
    return this.toModel(saved);
  }

  async findAll(): Promise<ExamModel[]> {
    const items = await super.find({ order: { id: 'DESC' } });
    return items.map((i) => this.toModel(i));
  }

  async getById(id: ExamId): Promise<ExamModel | null> {
    const found = await super.findById(id);
    return found ? this.toModel(found) : null;
  }

  async updateExam(id: ExamId, patch: UpdateExamInput): Promise<ExamModel> {
    await super.updateByIdPatch(id, {
      ...(patch.title !== undefined ? { title: patch.title } : {}),
      ...(patch.content !== undefined ? { content: patch.content } : {}),
      ...(patch.subject !== undefined
        ? { subject: patch.subject ?? null }
        : {}),
      ...(patch.description !== undefined
        ? { description: patch.description ?? null }
        : {}),
      ...(patch.totalScore !== undefined
        ? { totalScore: patch.totalScore }
        : {}),
      ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
    });
    const updated = await super.findById(id);
    if (!updated) throw new NotFoundException(`Exam with ID ${id} not found`);
    return this.toModel(updated);
  }

  async deleteExam(id: ExamId): Promise<void> {
    await super.deleteById(id);
  }
}
