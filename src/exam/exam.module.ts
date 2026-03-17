import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExamController } from './api/exam.controller';
import { ExamService } from './application/exam.service';
import { Exam } from './adapters/typeorm/exam.entity';
import { TypeOrmExamRepository } from './adapters/typeorm/typeorm-exam.repository';
import { EXAM_QUERY_PORT } from './ports/exam-query.port';
import { EXAM_REPOSITORY } from './ports/exam.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Exam])],
  controllers: [ExamController],
  providers: [
    ExamService,
    TypeOrmExamRepository,
    { provide: EXAM_REPOSITORY, useExisting: TypeOrmExamRepository },
    { provide: EXAM_QUERY_PORT, useExisting: ExamService },
  ],
  exports: [EXAM_QUERY_PORT],
})
export class ExamModule {}
