import { PipelineEngine } from './engine';
import { PipelineConfig } from './types';
import { logger } from './utils/logger';
import { PRCommentOutput } from './output/pr-comment';
import { TestRunner } from './validation/test-runner';

const DEFAULT_CONFIG: PipelineConfig = {
  agents: [
    { name: 'security-scanner', model: 'mimo-v2.5-pro', fallbackModels: ['claude-sonnet-4', 'deepseek-v3'], maxRetries: 3, temperature: 0.05, maxTokens: 8192, systemPrompt: '' },
    { name: 'code-quality', model: 'mimo-v2.5-pro', fallbackModels: ['claude-sonnet-4', 'deepseek-v3'], maxRetries: 3, temperature: 0.05, maxTokens: 8192, systemPrompt: '' },
    { name: 'performance-analyzer', model: 'mimo-v2.5-pro', fallbackModels: ['claude-sonnet-4', 'deepseek-v3'], maxRetries: 3, temperature: 0.05, maxTokens: 8192, systemPrompt: '' },
    { name: 'test-coverage', model: 'mimo-v2.5-pro', fallbackModels: ['claude-sonnet-4', 'deepseek-v3'], maxRetries: 3, temperature: 0.05, maxTokens: 8192, systemPrompt: '' },
  ],
  concurrency: 3,
  timeout: 120000,
  outputFormat: 'markdown',
};

async function main() {
  const args = process.argv.slice(2);
  const files = args.length > 0 ? args : ['src/**/*.ts'];

  logger.section('OpenClaw Code Pipeline v1.0.0');
  logger.info(`Powered by OpenClaw + MiMo-v2.5-pro`);
  logger.info(`Files: ${files.join(', ')}`);

  const engine = new PipelineEngine(DEFAULT_CONFIG);
  const result = await engine.run(files);

  // Generate PR comment
  const prOutput = new PRCommentOutput();
  const comment = prOutput.generate(result);
  logger.info('\nPR Comment generated.');

  // Run validation
  const validator = new TestRunner();
  const isValid = validator.validate(result);
  if (!isValid) {
    logger.error('Pipeline validation failed!');
    process.exit(1);
  }

  logger.success('Pipeline completed successfully!');
  logger.info(`Overall Score: ${result.overallScore}/100`);
  logger.info(`Total Tokens: ${result.totalTokens.toLocaleString()}`);
}

main().catch(err => {
  logger.error(`Pipeline failed: ${err.message}`);
  process.exit(1);
});
