/**
 * Agent configuration for OpenClaw Code Pipeline.
 *
 * Model allocation:
 *   Primary: mimo-v2.5-pro (all agents)
 *   Fallback chain: claude-sonnet-4 → deepseek-v3
 *
 * Design rationale:
 *   MiMo-v2.5-pro excels at structured reasoning and code analysis,
 *   making it ideal for multi-layer agent reasoning chains.
 *   Claude Sonnet provides strong fallback for complex natural language tasks.
 *   DeepSeek-V3 offers cost-effective fallback for high-volume runs.
 */
export const agentsConfig = {
  pipeline: {
    concurrency: 3,
    timeout: 120000,
    outputFormat: 'markdown' as const,
  },

  agents: [
    {
      name: 'security-scanner',
      model: 'mimo-v2.5-pro',
      fallbackModels: ['claude-sonnet-4', 'deepseek-v3'],
      maxRetries: 3,
      temperature: 0.05,
      maxTokens: 8192,
      systemPrompt: 'You are an expert security scanner. Analyze code for vulnerabilities, injection attacks, authentication flaws, and data exposure risks. Return structured findings with severity, confidence, and remediation.',
      reasoningLayers: 4,
      weight: 0.35,
    },
    {
      name: 'code-quality',
      model: 'mimo-v2.5-pro',
      fallbackModels: ['claude-sonnet-4', 'deepseek-v3'],
      maxRetries: 3,
      temperature: 0.05,
      maxTokens: 8192,
      systemPrompt: 'You are a code quality expert. Evaluate complexity, maintainability, naming conventions, and architectural patterns. Prioritize findings by impact.',
      reasoningLayers: 3,
      weight: 0.25,
    },
    {
      name: 'performance-analyzer',
      model: 'mimo-v2.5-pro',
      fallbackModels: ['claude-sonnet-4', 'deepseek-v3'],
      maxRetries: 3,
      temperature: 0.05,
      maxTokens: 8192,
      systemPrompt: 'You are a performance optimization expert. Detect N+1 queries, memory leaks, bundle size issues, and latency bottlenecks. Estimate impact on P95 latency.',
      reasoningLayers: 3,
      weight: 0.20,
    },
    {
      name: 'test-coverage',
      model: 'mimo-v2.5-pro',
      fallbackModels: ['claude-sonnet-4', 'deepseek-v3'],
      maxRetries: 3,
      temperature: 0.05,
      maxTokens: 8192,
      systemPrompt: 'You are a testing expert. Identify untested code paths, evaluate test quality, and generate meaningful test stubs. Focus on critical paths and edge cases.',
      reasoningLayers: 3,
      weight: 0.20,
    },
  ],

  models: {
    primary: 'mimo-v2.5-pro',
    fallback: ['claude-sonnet-4', 'deepseek-v3'],
    selection: 'MiMo as primary for structured reasoning; Claude for NL fallback; DeepSeek for cost optimization',
  },
};
