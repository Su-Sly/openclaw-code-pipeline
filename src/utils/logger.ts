import chalk from 'chalk';

const LEVELS = {
  debug: { color: chalk.gray, icon: '🔍' },
  info: { color: chalk.blue, icon: 'ℹ️ ' },
  success: { color: chalk.green, icon: '✅' },
  warn: { color: chalk.yellow, icon: '⚠️ ' },
  error: { color: chalk.red, icon: '❌' },
  agent: { color: chalk.cyan, icon: '🤖' },
} as const;

type Level = keyof typeof LEVELS;

class Logger {
  private prefix = '[openclaw-pipeline]';

  log(level: Level, message: string, meta?: Record<string, unknown>): void {
    const { color, icon } = LEVELS[level];
    const timestamp = new Date().toISOString().slice(11, 23);
    const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
    console.log(`${chalk.gray(timestamp)} ${icon} ${color(message)}${metaStr}`);
  }

  debug(msg: string, meta?: Record<string, unknown>) { this.log('debug', msg, meta); }
  info(msg: string, meta?: Record<string, unknown>) { this.log('info', msg, meta); }
  success(msg: string, meta?: Record<string, unknown>) { this.log('success', msg, meta); }
  warn(msg: string, meta?: Record<string, unknown>) { this.log('warn', msg, meta); }
  error(msg: string, meta?: Record<string, unknown>) { this.log('error', msg, meta); }
  agent(msg: string, meta?: Record<string, unknown>) { this.log('agent', msg, meta); }

  agentStart(name: string, model: string) {
    this.agent(`[${name}] Starting analysis with ${model}`);
  }

  agentComplete(name: string, score: number, duration: number, tokens: number) {
    this.success(`[${name}] Score: ${score}/100 | ${duration}ms | ${tokens} tokens`);
  }

  section(title: string) {
    console.log(`\n${chalk.bold.cyan('━'.repeat(50))}`);
    console.log(chalk.bold.cyan(`  ${title}`));
    console.log(chalk.bold.cyan('━'.repeat(50)));
  }
}

export const logger = new Logger();
