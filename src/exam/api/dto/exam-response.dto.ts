export class ExamResponseDto {
  id: number;
  title: string;
  content: string;
  subject: string | null;
  description: string | null;
  totalScore: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
