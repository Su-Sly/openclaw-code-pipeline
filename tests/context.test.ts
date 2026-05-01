import { SharedContext } from '../src/context';
import { AnalysisResult } from '../src/types';

describe('SharedContext', () => {
  let ctx: SharedContext;

  beforeEach(() => {
    ctx = new SharedContext();
  });

  test('set and get values', () => {
    ctx.set('key1', 'value1');
    expect(ctx.get('key1')).toBe('value1');
  });

  test('get returns undefined for missing keys', () => {
    expect(ctx.get('nonexistent')).toBeUndefined();
  });

  test('addResult and getResults', () => {
    const result: AnalysisResult = {
      agent: 'test',
      issues: [],
      score: 90,
      summary: 'test',
      duration: 100,
      tokensUsed: 1000,
      model: 'mimo-v2.5-pro',
    };
    ctx.addResult(result);
    expect(ctx.getResults()).toHaveLength(1);
    expect(ctx.getResults()[0].agent).toBe('test');
  });

  test('criticalPath flag set when > 5 errors', () => {
    const issues = Array.from({ length: 6 }, (_, i) => ({
      file: `f${i}.ts`, line: 1, column: 1, severity: 'error' as const,
      category: 'test', message: 'm', suggestion: 's', agent: 'test', confidence: 0.9,
    }));
    ctx.addResult({ agent: 'test', issues, score: 50, summary: '', duration: 0, tokensUsed: 0, model: 'mimo-v2.5-pro' });
    expect(ctx.get('criticalPath')).toBe(true);
  });

  test('withLock prevents concurrent access', async () => {
    const order: number[] = [];
    const p1 = ctx.withLock(async () => {
      order.push(1);
      await new Promise(r => setTimeout(r, 50));
      order.push(2);
    });
    const p2 = ctx.withLock(async () => {
      order.push(3);
    });
    await Promise.all([p1, p2]);
    expect(order).toEqual([1, 2, 3]);
  });

  test('buildAgentContext returns correct structure', () => {
    const actx = ctx.buildAgentContext(['a.ts'], 'test-agent', 'mimo-v2.5-pro', ['claude-sonnet-4']);
    expect(actx.files).toEqual(['a.ts']);
    expect(actx.config.name).toBe('test-agent');
    expect(actx.config.model).toBe('mimo-v2.5-pro');
    expect(actx.config.fallbackModels).toEqual(['claude-sonnet-4']);
  });
});
