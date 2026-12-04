import { expect, test } from 'bun:test';
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { envSnapshot } from '../src/env.ts';

// cleanupAgentRuntime runs in runInner's final teardown. Once the coding agent
// has run, a cleanup failure is a teardown failure, which the campaign tally
// reads as a grader void (held to the replacement cap); only a failure before
// the agent ran stays a setup failure. Only kimi provisioning yields a runtime
// cleanup dir, so the driver wraps the claude agent's provision to report one
// that cannot be removed. The driver runs in its own bun process because
// mock.module replaces the module for the rest of the process.
const ROOT = resolve(import.meta.dir, '..');
const MOCK = resolve(import.meta.dir, 'mock-gauntlet');

function driver(dir: string): string {
  const path = join(dir, 'driver.ts');
  const agents = join(ROOT, 'src', 'agents', 'index.ts');
  writeFileSync(
    path,
    [
      "import { mock } from 'bun:test';",
      `const real = await import(${JSON.stringify(agents)});`,
      // mock.module patches the namespace in place; keep the original first.
      'const resolveAgent = real.resolveAgent;',
      `mock.module(${JSON.stringify(agents)}, () => ({`,
      '  ...real,',
      '  resolveAgent: (cfg: Parameters<typeof resolveAgent>[0]) => {',
      '    const agent = resolveAgent(cfg);',
      '    const provision = agent.provision.bind(agent);',
      '    agent.provision = (home: never, runner: never) => ({',
      '      ...provision(home, runner),',
      "      KIMI_ENV_FILE: process.env['LOCKED_ENV_FILE'] ?? '',",
      '    });',
      '    return agent;',
      '  },',
      '}));',
      `const { runScenario } = await import(${JSON.stringify(join(ROOT, 'src', 'runner', 'index.ts'))});`,
      'const [scenarioDir, outRoot] = process.argv.slice(2);',
      'const result = await runScenario({',
      '  scenarioDir,',
      "  codingAgent: 'claude',",
      `  codingAgentsDir: ${JSON.stringify(join(ROOT, 'coding-agents'))},`,
      '  outRoot,',
      '});',
      'console.log(JSON.stringify(result.verdict.error));',
      '',
    ].join('\n'),
  );
  return path;
}

function scenario(dir: string, setupTail: string): string {
  const scn = join(dir, 'scn');
  mkdirSync(scn);
  writeFileSync(
    join(scn, 'story.md'),
    '---\nquorum_max_time: 1m\n---\nDo the thing.\n',
  );
  writeFileSync(
    join(scn, 'setup.sh'),
    `#!/usr/bin/env bash\nset -e\n${setupTail}\n`,
  );
  chmodSync(join(scn, 'setup.sh'), 0o755);
  writeFileSync(join(scn, 'checks.sh'), 'pre() { :; }\npost() { :; }\n');
  return scn;
}

interface CleanupRun {
  readonly error: { stage: string; message: string };
  readonly verdict: { final: string; gauntlet: unknown; error: unknown };
}

// The runtime dir sits in a read-and-search-only parent, so its removal fails.
function runWithLockedCleanup(setupTail: string): CleanupRun {
  const dir = mkdtempSync(join(tmpdir(), 'cleanup-stage-'));
  const parent = join(dir, 'locked');
  const runtime = join(parent, 'runtime');
  mkdirSync(runtime, { recursive: true });
  writeFileSync(join(runtime, 'kimi-runtime.env'), 'secret\n');
  chmodSync(parent, 0o500);
  const out = join(dir, 'out');
  try {
    const proc = Bun.spawnSync(
      ['bun', driver(dir), scenario(dir, setupTail), out],
      {
        env: {
          ...envSnapshot(),
          PATH: `${MOCK}:${envSnapshot()['PATH'] ?? ''}`,
          ANTHROPIC_API_KEY: 'sk-test',
          SUPERPOWERS_ROOT: mkdtempSync(join(tmpdir(), 'sproot-')),
          MOCK_GAUNTLET_FIXTURE: 'pass',
          LOCKED_ENV_FILE: join(runtime, 'kimi-runtime.env'),
        },
      },
    );
    expect(proc.exitCode, proc.stderr.toString()).toBe(0);
    const verdicts = readdirSync(out, {
      recursive: true,
      encoding: 'utf8',
    }).filter((p) => p.endsWith('verdict.json'));
    expect(verdicts.length).toBe(1);
    const verdict = JSON.parse(
      readFileSync(join(out, verdicts[0] ?? ''), 'utf8'),
    ) as CleanupRun['verdict'];
    const last = proc.stdout.toString().trim().split('\n').pop() ?? '';
    return { error: JSON.parse(last) as CleanupRun['error'], verdict };
  } finally {
    chmodSync(parent, 0o700);
  }
}

// Non-root only: root removes the runtime dir despite the locked parent.
const asUser = process.getuid?.() !== 0;

// The verdict is the file tally.py reads: a non-setup stage on a null Gauntlet
// layer is a grader void there, a setup stage a setup void.
test.if(asUser)(
  'a runtime cleanup failure after the agent ran is a teardown error',
  () => {
    const { error, verdict } = runWithLockedCleanup(':');
    expect(error.stage).toBe('teardown');
    expect(error.message).toContain('agent runtime cleanup failed');
    expect(verdict.final).toBe('indeterminate');
    expect(verdict.gauntlet).toBeNull();
    expect(verdict.error).toEqual(error);
  },
);

test.if(asUser)(
  'a runtime cleanup failure before the agent ran stays a setup error',
  () => {
    const { error, verdict } = runWithLockedCleanup('exit 1');
    expect(error.stage).toBe('setup');
    expect(error.message).toContain('agent runtime cleanup failed');
    expect(verdict.gauntlet).toBeNull();
  },
);
