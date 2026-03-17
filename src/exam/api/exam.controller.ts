import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/adapters/passport/guards/jwt.guard';
import { PositiveIntPipe } from '../../common/pipes/positive-int.pipe';
import { ExamService } from '../application/exam.service';
import type { ExamModel } from '../ports/exam.repository';
import { CreateExamDto } from './dto/create-exam.dto';
import { ExamResponseDto } from './dto/exam-response.dto';
import { UpdateExamDto } from './dto/update-exam.dto';

function toExamResponse(e: ExamModel): ExamResponseDto {
  return {
    id: e.id,
    title: e.title,
    content: e.content,
    subject: e.subject,
    description: e.description,
    totalScore: e.totalScore,
    isActive: e.isActive,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  };
}

@UseGuards(JwtAuthGuard)
@Controller('exam')
export class ExamController {
  constructor(private readonly examService: ExamService) {}

  @Post()
  async create(@Body() body: CreateExamDto): Promise<ExamResponseDto> {
    const exam = await this.examService.create(body);
    return toExamResponse(exam);
  }

  @Get()
  async findAll(): Promise<ExamResponseDto[]> {
    const exams = await this.examService.findAll();
    return exams.map(toExamResponse);
  }

  @Get(':id')
  async findOne(
    @Param('id', PositiveIntPipe) id: number,
  ): Promise<ExamResponseDto> {
    const exam = await this.examService.findOne(id);
    return toExamResponse(exam);
  }

  @Patch(':id')
  async update(
    @Param('id', PositiveIntPipe) id: number,
    @Body() body: UpdateExamDto,
  ): Promise<ExamResponseDto> {
    const exam = await this.examService.update(id, body);
    return toExamResponse(exam);
  }

  @Delete(':id')
  remove(@Param('id', PositiveIntPipe) id: number): Promise<void> {
    return this.examService.remove(id);
  }
}
