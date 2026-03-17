import { IsInt, Min } from 'class-validator';

export class GradeExamDto {
  @IsInt()
  @Min(1)
  examId: number;

  @IsInt()
  @Min(1)
  promptId: number;
}
