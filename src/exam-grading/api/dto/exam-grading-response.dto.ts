export class ExamGradingResponseDto {
  id: number;
  examId: number;
  promptId: number;
  score: number | null;
  evaluation: string | null;
  gradedBy: string | null;
  status: string;
  createdAt: Date;
}
