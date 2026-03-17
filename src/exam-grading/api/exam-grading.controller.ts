import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/adapters/passport/guards/jwt.guard';
import { PositiveIntPipe } from '../../common/pipes/positive-int.pipe';
import { ExamGradingService } from '../application/exam-grading.service';
import type { ExamGradingModel } from '../ports/exam-grading.repository';
import { CreateExamGradingDto } from './dto/create-exam-grading.dto';
import { ExamGradingResponseDto } from './dto/exam-grading-response.dto';
import { GradeExamDto } from './dto/grade-exam.dto';
import { UpdateExamGradingDto } from './dto/update-exam-grading.dto';

function toExamGradingResponse(g: ExamGradingModel): ExamGradingResponseDto {
  return {
    id: g.id,
    examId: g.examId,
    promptId: g.promptId,
    score: g.score,
    evaluation: g.evaluation,
    gradedBy: g.gradedBy,
    status: g.status,
    createdAt: g.createdAt,
  };
}

@UseGuards(JwtAuthGuard)
@Controller('exam-grading')
export class ExamGradingController {
  constructor(private readonly examGradingService: ExamGradingService) {}

  @Post('grade')
  @HttpCode(200)
  async gradeExam(@Body() body: GradeExamDto): Promise<ExamGradingResponseDto> {
    const grading = await this.examGradingService.gradeExam(
      body.examId,
      body.promptId,
    );
    return toExamGradingResponse(grading);
  }

  @Post()
  async create(
    @Body() body: CreateExamGradingDto,
  ): Promise<ExamGradingResponseDto> {
    const grading = await this.examGradingService.create(body);
    return toExamGradingResponse(grading);
  }

  @Get()
  async findAll(): Promise<ExamGradingResponseDto[]> {
    const items = await this.examGradingService.findAll();
    return items.map(toExamGradingResponse);
  }

  @Get(':id')
  async findOne(
    @Param('id', PositiveIntPipe) id: number,
  ): Promise<ExamGradingResponseDto> {
    const grading = await this.examGradingService.findOne(id);
    return toExamGradingResponse(grading);
  }

  @Get('exam/:examId')
  async findByExamId(
    @Param('examId', PositiveIntPipe) examId: number,
  ): Promise<ExamGradingResponseDto[]> {
    const items = await this.examGradingService.findByExamId(examId);
    return items.map(toExamGradingResponse);
  }

  @Get('prompt/:promptId')
  async findByPromptId(
    @Param('promptId', PositiveIntPipe) promptId: number,
  ): Promise<ExamGradingResponseDto[]> {
    const items = await this.examGradingService.findByPromptId(promptId);
    return items.map(toExamGradingResponse);
  }

  @Patch(':id')
  async update(
    @Param('id', PositiveIntPipe) id: number,
    @Body() body: UpdateExamGradingDto,
  ): Promise<ExamGradingResponseDto> {
    const grading = await this.examGradingService.update(id, body);
    return toExamGradingResponse(grading);
  }

  @Delete(':id')
  remove(@Param('id', PositiveIntPipe) id: number): Promise<void> {
    return this.examGradingService.remove(id);
  }
}
