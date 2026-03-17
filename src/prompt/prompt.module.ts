import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PromptController } from './api/prompt.controller';
import { PromptService } from './application/prompt.service';
import { Prompt } from './adapters/typeorm/prompt.entity';
import { TypeOrmPromptRepository } from './adapters/typeorm/typeorm-prompt.repository';
import { PROMPT_QUERY_PORT } from './ports/prompt-query.port';
import { PROMPT_REPOSITORY } from './ports/prompt.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Prompt])],
  controllers: [PromptController],
  providers: [
    PromptService,
    TypeOrmPromptRepository,
    { provide: PROMPT_REPOSITORY, useExisting: TypeOrmPromptRepository },
    { provide: PROMPT_QUERY_PORT, useExisting: PromptService },
  ],
  exports: [PROMPT_QUERY_PORT],
})
export class PromptModule {}
