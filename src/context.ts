import { AgentContext, AnalysisResult } from './types';

/**
 * Shared context manager for multi-agent pipeline.
 * Enables data flow between agents without tight coupling.
 */
export class SharedContext {
  private state = new Map<string, unknown>();
  private history: AnalysisResult[] = [];
  private lock = false;

  set(key: string, value: unknown): void {
    this.state.set(key, value);
  }

  get<T>(key: string): T | undefined {
    return this.state.get(key) as T | undefined;
  }

  addResult(result: AnalysisResult): void {
    this.history.push(result);
    // Auto-signal downstream agents when critical issues found
    if (result.issues.filter(i => i.severity === 'error').length > 5) {
      this.set('criticalPath', true);
    }
  }

  getResults(): AnalysisResult[] {
    return [...this.history];
  }

  buildAgentContext(files: string[], agentName: string, model: string, fallbackModels: string[]): AgentContext {
    return {
      files,
      config: {
        name: agentName,
        model,
        fallbackModels,
        maxRetries: 3,
        temperature: 0.1,
        maxTokens: 8192,
        systemPrompt: '',
      },
      sharedState: this.state,
      previousResults: this.history,
    };
  }

  async withLock<T>(fn: () => Promise<T>): Promise<T> {
    while (this.lock) await new Promise(r => setTimeout(r, 10));
    this.lock = true;
    try {
      return await fn();
    } finally {
      this.lock = false;
    }
  }
}
