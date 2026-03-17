import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ModelProvider } from '../../ports/prompt.repository';

export type PromptMessageRow = {
  role: string;
  content: string;
};

@Entity('prompts')
export class Prompt {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  purpose: string;

  @Column({ type: 'text', nullable: true })
  instruction: string | null;

  @Column({ type: 'int' })
  priority: number;

  @Column({ type: 'varchar', length: 255 })
  domain: string;

  @Column({ type: 'simple-array' })
  stop: string[];

  @Column({ type: 'varchar', length: 255 })
  model: string;

  @Column({ type: 'float' })
  temperature: number;

  @Column({ type: 'float' })
  presencePenalty: number;

  @Column({ type: 'int' })
  maxTokens: number;

  @Column({ type: 'float' })
  frequencyPenalty: number;

  @Column({ type: 'float' })
  topP: number;

  @Column({ type: 'boolean', default: false })
  isDefault: boolean;

  @Column({ type: 'varchar', length: 255 })
  categoryId: string;

  @Column({ type: 'boolean', default: false })
  release: boolean;

  @Column({ type: 'json' })
  messages: PromptMessageRow[];

  @Column({
    type: 'enum',
    enum: ModelProvider,
    default: ModelProvider.OPENAI,
  })
  modelProvider: ModelProvider;
}
