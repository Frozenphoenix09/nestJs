import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExamModule } from '../exam/exam.module';
import { PromptModule } from '../prompt/prompt.module';
import { ModelProvider } from '../prompt/ports/prompt.repository';
import { ExamGradingController } from './api/exam-grading.controller';
import { ExamGradingService } from './application/exam-grading.service';
import { FakeAnthropicGradingService } from './adapters/ai/fake-anthropic-grading.service';
import { FakeGeminiGradingService } from './adapters/ai/fake-gemini-grading.service';
import { FakeOpenAiGradingService } from './adapters/ai/fake-openai-grading.service';
import { ExamGrading } from './adapters/typeorm/exam-grading.entity';
import { TypeOrmExamGradingRepository } from './adapters/typeorm/typeorm-exam-grading.repository';
import { EXAM_GRADING_REPOSITORY } from './ports/exam-grading.repository';

@Module({
  imports: [TypeOrmModule.forFeature([ExamGrading]), ExamModule, PromptModule],
  controllers: [ExamGradingController],
  providers: [
    ExamGradingService,
    TypeOrmExamGradingRepository,
    {
      provide: EXAM_GRADING_REPOSITORY,
      useExisting: TypeOrmExamGradingRepository,
    },
    { provide: ModelProvider.OPENAI, useClass: FakeOpenAiGradingService },
    { provide: ModelProvider.ANTHROPIC, useClass: FakeAnthropicGradingService },
    { provide: ModelProvider.GEMINI, useClass: FakeGeminiGradingService },
  ],
  exports: [ExamGradingService],
})
export class ExamGradingModule {}
