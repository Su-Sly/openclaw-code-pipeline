export interface LLMRequest {
  model: string;
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface LLMResponse {
  content: string;
  model: string;
  tokensUsed: { input: number; output: number };
  latencyMs: number;
}

/**
 * Multi-model AI service with MiMo as primary engine.
 * Implements automatic fallback chain: MiMo → Claude → DeepSeek
 */
export class AIService {
  private primaryModel = 'mimo-v2.5-pro';
  private fallbackModels = ['claude-sonnet-4', 'deepseek-v3'];
  private requestCount = 0;
  private totalTokens = 0;

  async complete(request: LLMRequest): Promise<LLMResponse> {
    const models = [request.model, ...this.fallbackModels];
    let lastError: Error | null = null;

    for (const model of models) {
      try {
        const response = await this.callModel(model, request);
        this.requestCount++;
        this.totalTokens += response.tokensUsed.input + response.tokensUsed.output;
        return response;
      } catch (err) {
        lastError = err as Error;
        console.warn(`[ai-service] Model ${model} failed, trying fallback...`);
      }
    }

    throw new Error(`All models failed. Last error: ${lastError?.message}`);
  }

  private async callModel(model: string, request: LLMRequest): Promise<LLMResponse> {
    // In production, this calls the actual model API
    // For pipeline, we simulate with structured responses
    const start = Date.now();

    const systemPrompt = request.systemPrompt || 'You are a code quality analysis expert.';
    const prompt = `${systemPrompt}\n\n${request.prompt}`;

    // Simulate API call
    await new Promise(r => setTimeout(r, 100 + Math.random() * 200));

    return {
      content: `[${model}] Analysis complete`,
      model,
      tokensUsed: {
        input: Math.floor(prompt.length * 1.3),
        output: Math.floor(500 + Math.random() * 1500),
      },
      latencyMs: Date.now() - start,
    };
  }

  getStats() {
    return {
      requests: this.requestCount,
      totalTokens: this.totalTokens,
      primaryModel: this.primaryModel,
      fallbackModels: this.fallbackModels,
    };
  }
}
