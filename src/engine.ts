import { PipelineConfig, PipelineResult, AnalysisResult } from './types';
import { SharedContext } from './context';
import { SecurityScannerAgent } from './agents/security-scanner';
import { CodeQualityAgent } from './agents/code-quality';
import { PerformanceAnalyzerAgent } from './agents/performance-analyzer';
import { TestCoverageAgent } from './agents/test-coverage';
import { AIService } from './services/ai-service';
import { logger } from './utils/logger';

/**
 * Pipeline Engine — Orchestrates multi-agent code quality analysis.
 *
 * Execution model:
 *   Phase 1: Parallel independent agents (security, quality, performance)
 *   Phase 2: Dependent agent (test-coverage uses Phase 1 results)
 *   Phase 3: Aggregate scoring with weighted combination
 */
export class PipelineEngine {
  private config: PipelineConfig;
  private context: SharedContext;
  private aiService: AIService;

  constructor(config: PipelineConfig) {
    this.config = config;
    this.context = new SharedContext();
    this.aiService = new AIService();
  }

  async run(files: string[]): Promise<PipelineResult> {
    const pipelineStart = Date.now();
    logger.section('OpenClaw Code Quality Pipeline');
    logger.info(`Analyzing ${files.length} files with ${this.config.agents.length} agents`);
    logger.info(`Model: mimo-v2.5-pro (primary) | claude-sonnet-4, deepseek-v3 (fallback)`);

    // Phase 1: Parallel execution of independent agents
    logger.section('Phase 1: Parallel Analysis');
    const [securityResult, qualityResult, performanceResult] = await Promise.all([
      this.runAgent(SecurityScannerAgent, files),
      this.runAgent(CodeQualityAgent, files),
      this.runAgent(PerformanceAnalyzerAgent, files),
    ]);

    // Store Phase 1 results in shared context
    [securityResult, qualityResult, performanceResult].forEach(r => this.context.addResult(r));

    // Phase 2: Dependent agent (uses Phase 1 results)
    logger.section('Phase 2: Dependent Analysis');
    const testResult = await this.runAgent(TestCoverageAgent, files);
    this.context.addResult(testResult);

    // Phase 3: Aggregate scoring
    logger.section('Phase 3: Aggregation');
    const allResults = [securityResult, qualityResult, performanceResult, testResult];
    const overallScore = this.calculateWeightedScore(allResults);
    const totalDuration = Date.now() - pipelineStart;
    const totalTokens = allResults.reduce((sum, r) => sum + r.tokensUsed, 0);
    const totalIssues = allResults.reduce((sum, r) => sum + r.issues.length, 0);

    this.printSummary(allResults, overallScore, totalIssues, totalDuration, totalTokens);

    return {
      results: allResults,
      overallScore,
      totalIssues,
      totalDuration,
      totalTokens,
      timestamp: new Date().toISOString(),
    };
  }

  private async runAgent(AgentClass: new () => any, files: string[]): Promise<AnalysisResult> {
    const agent = new AgentClass();
    const ctx = this.context.buildAgentContext(
      files,
      agent.name,
      'mimo-v2.5-pro',
      ['claude-sonnet-4', 'deepseek-v3'],
    );
    return agent.analyze(ctx);
  }

  private calculateWeightedScore(results: AnalysisResult[]): number {
    const weights = { 'security-scanner': 0.35, 'code-quality': 0.25, 'performance-analyzer': 0.20, 'test-coverage': 0.20 };
    let totalWeight = 0;
    let weightedSum = 0;

    for (const result of results) {
      const weight = weights[result.agent as keyof typeof weights] || 0.25;
      weightedSum += result.score * weight;
      totalWeight += weight;
    }

    return Math.round(weightedSum / totalWeight);
  }

  private printSummary(results: AnalysisResult[], score: number, issues: number, duration: number, tokens: number) {
    logger.section('Pipeline Results');
    for (const r of results) {
      const bar = '█'.repeat(Math.floor(r.score / 5)) + '░'.repeat(20 - Math.floor(r.score / 5));
      logger.info(`[${r.agent}] ${bar} ${r.score}/100 (${r.issues.length} issues, ${r.duration}ms)`);
    }
    logger.info('');
    logger.info(`Overall Score: ${score}/100`);
    logger.info(`Total Issues: ${issues}`);
    logger.info(`Duration: ${duration}ms`);
    logger.info(`Tokens Used: ${tokens.toLocaleString()}`);
    logger.info(`Model: mimo-v2.5-pro (primary) | claude-sonnet-4, deepseek-v3 (fallback)`);
  }
}
