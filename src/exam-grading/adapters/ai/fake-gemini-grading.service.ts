import { Injectable } from '@nestjs/common';
import type {
  AiGradingService,
  GradingResult,
  ModelConfig,
} from '../../ports/ai-grading.service';
import type { PromptMessage } from '../../../prompt/ports/prompt.repository';

@Injectable()
export class FakeGeminiGradingService implements AiGradingService {
  grade(
    _examContent: string,
    _promptMessages: PromptMessage[],
    modelConfig: ModelConfig,
  ): Promise<GradingResult> {
    const score = this.randomScore();
    return Promise.resolve({
      numericScore: score,
      feedback: {
        headline: `Kết quả (fake): ${score}/10`,
        details: [
          'Ý chính tương đối đầy đủ',
          'Một vài chỗ dùng từ chưa nhất quán',
        ],
        suggestions: [
          'Thêm dẫn chứng/đoạn trích để củng cố luận điểm',
          'Rà soát lỗi diễn đạt và chuẩn hoá thuật ngữ',
        ],
      },
      provenance: {
        provider: 'Gemini',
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
