import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { ExamForGrading, ExamQueryPort } from '../ports/exam-query.port';
import {
  EXAM_REPOSITORY,
  type CreateExamInput,
  type ExamId,
  type ExamModel,
  type ExamRepository,
  type UpdateExamInput,
} from '../ports/exam.repository';

@Injectable()
export class ExamService implements ExamQueryPort {
  constructor(
    @Inject(EXAM_REPOSITORY) private readonly examRepository: ExamRepository,
  ) {}

  async getExamForGrading(id: ExamId): Promise<ExamForGrading> {
    const exam = await this.findOne(id);
    return { id: exam.id, content: exam.content };
  }

  create(input: CreateExamInput): Promise<ExamModel> {
    return this.examRepository.createExam(input);
  }

  findAll(): Promise<ExamModel[]> {
    return this.examRepository.findAll();
  }

  async findOne(id: ExamId): Promise<ExamModel> {
    const exam = await this.examRepository.getById(id);
    if (!exam) throw new NotFoundException(`Exam with ID ${id} not found`);
    return exam;
  }

  update(id: ExamId, patch: UpdateExamInput): Promise<ExamModel> {
    return this.examRepository.updateExam(id, patch);
  }

  remove(id: ExamId): Promise<void> {
    return this.examRepository.deleteExam(id);
  }
}
