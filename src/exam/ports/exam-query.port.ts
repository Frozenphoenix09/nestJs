export type ExamForGrading = {
  id: number;
  content: string;
};

export interface ExamQueryPort {
  getExamForGrading(id: number): Promise<ExamForGrading>;
}

export const EXAM_QUERY_PORT = Symbol('EXAM_QUERY_PORT');
