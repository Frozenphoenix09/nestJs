export type ExamId = number;

export type ExamModel = {
  id: ExamId;
  title: string;
  content: string;
  subject: string | null;
  description: string | null;
  totalScore: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateExamInput = {
  title: string;
  content: string;
  subject?: string;
  description?: string;
  totalScore?: number;
  isActive?: boolean;
};

export type UpdateExamInput = Partial<CreateExamInput>;

export interface ExamRepository {
  createExam(data: CreateExamInput): Promise<ExamModel>;
  findAll(): Promise<ExamModel[]>;
  getById(id: ExamId): Promise<ExamModel | null>;
  updateExam(id: ExamId, patch: UpdateExamInput): Promise<ExamModel>;
  deleteExam(id: ExamId): Promise<void>;
}

export const EXAM_REPOSITORY = Symbol('EXAM_REPOSITORY');
