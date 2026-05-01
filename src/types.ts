export interface AgentConfig {
  name: string;
  model: string;
  fallbackModels: string[];
  maxRetries: number;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
}

export interface PipelineConfig {
  agents: AgentConfig[];
  concurrency: number;
  timeout: number;
  outputFormat: 'markdown' | 'json' | 'html';
}

export interface CodeIssue {
  file: string;
  line: number;
  column: number;
  severity: 'error' | 'warning' | 'info';
  category: string;
  message: string;
  suggestion: string;
  agent: string;
  confidence: number;
}

export interface AnalysisResult {
  agent: string;
  issues: CodeIssue[];
  score: number;
  summary: string;
  duration: number;
  tokensUsed: number;
  model: string;
}

export interface PipelineResult {
  results: AnalysisResult[];
  overallScore: number;
  totalIssues: number;
  totalDuration: number;
  totalTokens: number;
  timestamp: string;
}

export interface AgentContext {
  files: string[];
  config: AgentConfig;
  sharedState: Map<string, unknown>;
  previousResults: AnalysisResult[];
}
