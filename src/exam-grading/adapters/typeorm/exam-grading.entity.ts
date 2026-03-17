import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Exam } from '../../../exam/adapters/typeorm/exam.entity';
import { Prompt } from '../../../prompt/adapters/typeorm/prompt.entity';

@Entity('exam_grading')
export class ExamGrading {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  examId: number;

  @Column({ type: 'int' })
  promptId: number;

  @ManyToOne(() => Exam)
  @JoinColumn({ name: 'examId' })
  exam: Exam;

  @ManyToOne(() => Prompt)
  @JoinColumn({ name: 'promptId' })
  prompt: Prompt;

  @Column({ type: 'float', nullable: true })
  score: number | null;

  @Column({ type: 'text', nullable: true })
  evaluation: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  gradedBy: string | null;

  @Column({ type: 'varchar', length: 32, default: 'pending' })
  status: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
