import { Injectable } from '@nestjs/common';
import type {
  AiGradingService,
  GradingResult,
  ModelConfig,
} from '../../ports/ai-grading.service';
import type { PromptMessage } from '../../../prompt/ports/prompt.repository';

@Injectable()
export class FakeOpenAiGradingService implements AiGradingService {
  grade(
    _examContent: string,
    _promptMessages: PromptMessage[],
    modelConfig: ModelConfig,
  ): Promise<GradingResult> {
    const score = this.randomScore();
    return Promise.resolve({
      numericScore: score,
      feedback: {
        headline: `Kết quả chấm (fake): ${score}/10`,
        details: [
          'Bố cục có mở–thân–kết rõ ràng',
          'Lập luận tương đối mạch lạc nhưng thiếu dẫn chứng cụ thể',
        ],
        suggestions: [
          'Bổ sung ví dụ/định nghĩa để tăng tính thuyết phục',
          'Kết luận nên tóm tắt lại luận điểm và nêu thông điệp chính',
        ],
      },
      provenance: {
        provider: 'OpenAI',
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
