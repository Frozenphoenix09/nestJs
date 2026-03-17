export type ExamGradingId = number;

export type ExamGradingModel = {
  id: ExamGradingId;
  examId: number;
  promptId: number;
  score: number | null;
  evaluation: string | null;
  gradedBy: string | null;
  status: string;
  createdAt: Date;
};

export type CreateExamGradingInput = {
  examId: number;
  promptId: number;
  score?: number;
  evaluation?: string;
  gradedBy?: string;
  status?: string;
};

export type UpdateExamGradingInput = Partial<CreateExamGradingInput>;

export interface ExamGradingRepository {
  createGrading(data: CreateExamGradingInput): Promise<ExamGradingModel>;
  findAll(): Promise<ExamGradingModel[]>;
  getById(id: ExamGradingId): Promise<ExamGradingModel | null>;
  findByExamId(examId: number): Promise<ExamGradingModel[]>;
  findByPromptId(promptId: number): Promise<ExamGradingModel[]>;
  findByExamAndPrompt(
    examId: number,
    promptId: number,
  ): Promise<ExamGradingModel | null>;
  updateGrading(
    id: ExamGradingId,
    patch: UpdateExamGradingInput,
  ): Promise<ExamGradingModel>;
  deleteGrading(id: ExamGradingId): Promise<void>;
}

export const EXAM_GRADING_REPOSITORY = Symbol('EXAM_GRADING_REPOSITORY');
