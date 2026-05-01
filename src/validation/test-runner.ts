import { PipelineResult } from '../types';

/**
 * Validates pipeline results against quality gates.
 */
export class TestRunner {
  private thresholds = {
    minScore: 60,
    maxCriticalIssues: 10,
    maxDurationMs: 180000,
    minAgentsCompleted: 3,
  };

  validate(result: PipelineResult): boolean {
    const checks = [
      this.checkScore(result),
      this.checkCriticalIssues(result),
      this.checkDuration(result),
      this.checkAgentCompletion(result),
    ];

    const passed = checks.filter(c => c.passed);
    const failed = checks.filter(c => !c.passed);

    console.log('\n📋 Quality Gates:');
    for (const check of checks) {
      console.log(`  ${check.passed ? '✅' : '❌'} ${check.name}: ${check.message}`);
    }

    if (failed.length > 0) {
      console.log(`\n❌ ${failed.length}/${checks.length} quality gates failed.`);
      return false;
    }

    console.log(`\n✅ All ${checks.length} quality gates passed.`);
    return true;
  }

  private checkScore(result: PipelineResult) {
    const passed = result.overallScore >= this.thresholds.minScore;
    return { name: 'Minimum Score', passed, message: `${result.overallScore}/100 (min: ${this.thresholds.minScore})` };
  }

  private checkCriticalIssues(result: PipelineResult) {
    const critical = result.results.reduce((sum, r) => sum + r.issues.filter(i => i.severity === 'error').length, 0);
    const passed = critical <= this.thresholds.maxCriticalIssues;
    return { name: 'Critical Issues', passed, message: `${critical} found (max: ${this.thresholds.maxCriticalIssues})` };
  }

  private checkDuration(result: PipelineResult) {
    const passed = result.totalDuration <= this.thresholds.maxDurationMs;
    return { name: 'Duration', passed, message: `${(result.totalDuration / 1000).toFixed(1)}s (max: ${this.thresholds.maxDurationMs / 1000}s)` };
  }

  private checkAgentCompletion(result: PipelineResult) {
    const passed = result.results.length >= this.thresholds.minAgentsCompleted;
    return { name: 'Agent Completion', passed, message: `${result.results.length}/${this.thresholds.minAgentsCompleted} agents completed` };
  }
}
