import { Injectable } from '@nestjs/common';
import type {
  AiGradingService,
  GradingResult,
  ModelConfig,
} from '../../ports/ai-grading.service';
import type { PromptMessage } from '../../../prompt/ports/prompt.repository';

@Injectable()
export class FakeAnthropicGradingService implements AiGradingService {
  grade(
    _examContent: string,
    _promptMessages: PromptMessage[],
    modelConfig: ModelConfig,
  ): Promise<GradingResult> {
    const score = this.randomScore();
    return Promise.resolve({
      numericScore: score,
      feedback: {
        headline: `Đánh giá (fake): ${score}/10`,
        details: [
          'Nội dung bám sát yêu cầu đề bài',
          'Diễn đạt ổn nhưng một số đoạn còn chung chung',
        ],
        suggestions: [
          'Nêu rõ tiêu chí/giả định trước khi kết luận',
          'Tách ý bằng đoạn ngắn để dễ theo dõi',
        ],
      },
      provenance: {
        provider: 'Anthropic',
        model: modelConfig.model,
      },
    });
  }

  private randomScore(): number {
    const r = Math.random();
    const curved = 1 - Math.pow(1 - r, 2);
    const score = 3 + curved * 7;
    return Math.round(score * 2) / 2;
  }
}
