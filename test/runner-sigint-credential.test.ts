import { expect, test } from 'bun:test';
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import type { AgentStop } from '../src/agents/agy-teardown.ts';
import { envSnapshot } from '../src/env.ts';
import { defaultStopAgent, stopRunOnSigint } from '../src/runner/stopped.ts';

// Placeholder provider table: the seeded config can carry a literal header.
const SEEDED_CONFIG =
  '[model_providers.p]\nhttp_headers = { Authorization = "Bearer PLACEHOLDER-SECRET" }\n';

// The default asks the host's tmux, where another run's hung server would fail
// these tests.
const noAgent = (): AgentStop => ({ found: false });

// The CLI's SIGINT handler exits the process without running runInner's
// finally, so the handler's own helper must delete the live Codex login. The
// helper is tested directly because the handler is a closure inside the
// commander action and calls process.exit.
test('stopRunOnSigint removes the live Codex login and writes the verdict', () => {
  const outRoot = mkdtempSync(join(tmpdir(), 'out-'));
  const runDir = join(outRoot, 'runs', 'r1');
  mkdirSync(runDir, { recursive: true });
  const codex = join(outRoot, 'workspaces', 'r1', 'home', '.codex');
  mkdirSync(codex, { recursive: true });
  writeFileSync(join(codex, 'auth.json'), '{"tok":"secret"}\n');
  writeFileSync(join(codex, 'config.toml'), SEEDED_CONFIG);

  stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', noAgent);

  expect(existsSync(join(codex, 'auth.json'))).toBe(false);
  expect(existsSync(join(codex, 'config.toml'))).toBe(false);
  expect(
    JSON.parse(readFileSync(join(runDir, 'verdict.json'), 'utf8')).error.stage,
  ).toBe('stopped');
});

test('stopRunOnSigint removes the login without any marker file', () => {
  const outRoot = mkdtempSync(join(tmpdir(), 'out-'));
  const runDir = join(outRoot, 'runs', 'r1');
  mkdirSync(runDir, { recursive: true });
  const codex = join(outRoot, 'workspaces', 'r1', 'home', '.codex');
  mkdirSync(codex, { recursive: true });
  writeFileSync(join(codex, 'auth.json'), '{"tok":"secret"}\n');

  stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', noAgent);

  expect(existsSync(join(codex, 'auth.json'))).toBe(false);
});

function stoppedRun(): { outRoot: string; runDir: string; codex: string } {
  const outRoot = mkdtempSync(join(tmpdir(), 'out-'));
  const runDir = join(outRoot, 'runs', 'r1');
  mkdirSync(runDir, { recursive: true });
  const codex = join(outRoot, 'workspaces', 'r1', 'home', '.codex');
  mkdirSync(codex, { recursive: true });
  return { outRoot, runDir, codex };
}

const ID = {
  scenario: 's',
  codingAgent: 'claude',
  startedAt: '2026-12-03T00:00:00.000Z',
};

// The agent can leave .codex without owner write permission; the first removal
// then fails with EACCES, and a swallowed failure would keep the login.
test('stopRunOnSigint restores write permission on .codex and removes the login', () => {
  if (process.getuid?.() === 0) {
    return;
  }
  const { outRoot, runDir, codex } = stoppedRun();
  writeFileSync(join(codex, 'auth.json'), '{"tok":"secret"}\n');
  writeFileSync(join(codex, 'config.toml'), SEEDED_CONFIG);
  chmodSync(codex, 0o500);
  try {
    const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', noAgent);
    expect(existsSync(join(codex, 'auth.json'))).toBe(false);
    expect(existsSync(join(codex, 'config.toml'))).toBe(false);
    expect(status).toBe(2);
    expect(
      JSON.parse(readFileSync(join(runDir, 'verdict.json'), 'utf8')).error
        .stage,
    ).toBe('stopped');
  } finally {
    if (existsSync(codex)) {
      chmodSync(codex, 0o700);
    }
  }
});

test('stopRunOnSigint records a teardown error when the login cannot be removed', () => {
  const { outRoot, runDir, codex } = stoppedRun();
  // A non-empty directory named auth.json defeats the non-recursive removal
  // even after the permission restore.
  mkdirSync(join(codex, 'auth.json'));
  writeFileSync(join(codex, 'auth.json', 'tok'), 'secret\n');

  const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', noAgent);

  expect(status).not.toBe(0);
  const verdict = JSON.parse(
    readFileSync(join(runDir, 'verdict.json'), 'utf8'),
  );
  expect(verdict.final).toBe('indeterminate');
  expect(verdict.error.stage).toBe('teardown');
  expect(verdict.error.message).toContain(codex);
});

// The raw Codex rollouts are evidence kept in the run record directory, under
// the quarantine name; only the copied secrets go.
test('stopRunOnSigint keeps the Codex session logs in the quarantine', () => {
  const { outRoot, runDir, codex } = stoppedRun();
  writeFileSync(join(codex, 'auth.json'), '{"tok":"secret"}\n');
  writeFileSync(join(codex, 'config.toml'), SEEDED_CONFIG);
  const day = join(codex, 'sessions', '2026', '12', '04');
  mkdirSync(day, { recursive: true });
  writeFileSync(join(day, 'rollout-x.jsonl'), '{"t":1}\n');

  const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', noAgent);

  expect(status).toBe(2);
  expect(existsSync(codex)).toBe(false);
  const residue = readdirSync(runDir).filter((n) =>
    n.startsWith('.codex-quarantine'),
  );
  expect(residue).toHaveLength(1);
  const q = join(runDir, residue[0] ?? '');
  expect(
    readFileSync(
      join(q, 'sessions', '2026', '12', '04', 'rollout-x.jsonl'),
      'utf8',
    ),
  ).toBe('{"t":1}\n');
  expect(existsSync(join(q, 'auth.json'))).toBe(false);
  expect(existsSync(join(q, 'config.toml'))).toBe(false);
});

test('stopRunOnSigint unlinks a symlinked .codex and leaves its target alone', () => {
  const { outRoot, runDir, codex } = stoppedRun();
  rmSync(codex, { recursive: true });
  const operator = mkdtempSync(join(tmpdir(), 'operator-'));
  writeFileSync(join(operator, 'auth.json'), '{"tok":"operator"}\n');
  writeFileSync(join(operator, 'config.toml'), SEEDED_CONFIG);
  symlinkSync(operator, codex);

  const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', noAgent);

  expect(status).toBe(2);
  expect(existsSync(codex)).toBe(false);
  expect(readFileSync(join(operator, 'auth.json'), 'utf8')).toBe(
    '{"tok":"operator"}\n',
  );
  expect(readFileSync(join(operator, 'config.toml'), 'utf8')).toBe(
    SEEDED_CONFIG,
  );
});

// A read-only home makes the move of the symlinked .codex into quarantine fail
// with EACCES, and the owner-write restore refuses to follow the link. The stop
// must then report the failure, not a plain stop, and leave the link target
// alone.
test.if(process.getuid?.() !== 0)(
  'SIGINT cleanup reports a symlinked .codex whose move into quarantine fails',
  () => {
    const { outRoot, runDir, codex } = stoppedRun();
    const home = dirname(codex);
    const operator = mkdtempSync(join(tmpdir(), 'operator-'));
    try {
      rmSync(codex, { recursive: true });
      writeFileSync(join(operator, 'auth.json'), '{"tok":"operator"}\n');
      chmodSync(operator, 0o750);
      symlinkSync(operator, codex);
      chmodSync(home, 0o500);

      const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', noAgent);

      expect(status).toBe(1);
      const verdict = JSON.parse(
        readFileSync(join(runDir, 'verdict.json'), 'utf8'),
      );
      expect(verdict.final).toBe('indeterminate');
      expect(verdict.error.stage).toBe('teardown');
      expect(verdict.error.message).toContain(codex);
      expect(lstatSync(codex).isSymbolicLink()).toBe(true);
      expect(statSync(operator).mode & 0o777).toBe(0o750);
      expect(readFileSync(join(operator, 'auth.json'), 'utf8')).toBe(
        '{"tok":"operator"}\n',
      );
    } finally {
      chmodSync(home, 0o700);
      rmSync(outRoot, { recursive: true, force: true });
      rmSync(operator, { recursive: true, force: true });
    }
  },
);

// No permission setting lets the move into quarantine succeed and then makes
// the unlink fail (both need write permission on a parent the cleanup owns), so
// a driver in its own bun process replaces node:fs and fails unlinkSync on the
// quarantine with EACCES.
function unlinkFailingDriver(dir: string): string {
  const path = join(dir, 'unlink-driver.ts');
  writeFileSync(
    path,
    [
      "import { mock } from 'bun:test';",
      "import * as realFs from 'node:fs';",
      'const fs = { ...realFs };',
      'const [outRoot, runDir] = process.argv.slice(2);',
      'let unlinkCalls = 0;',
      "mock.module('node:fs', () => ({",
      '  ...fs,',
      '  unlinkSync: (...a: Parameters<typeof fs.unlinkSync>) => {',
      '    if (String(a[0]).startsWith(`${runDir}/.codex-quarantine`)) {',
      '      unlinkCalls++;',
      "      throw Object.assign(new Error('EACCES: permission denied, unlink'), {",
      "        code: 'EACCES',",
      '      });',
      '    }',
      '    fs.unlinkSync(...a);',
      '  },',
      '}));',
      `const { stopRunOnSigint } = await import(${JSON.stringify(join(resolve(import.meta.dir, '..'), 'src', 'runner', 'stopped.ts'))});`,
      'const status = stopRunOnSigint(outRoot, runDir, {',
      "  scenario: 's',",
      "  codingAgent: 'claude',",
      "  startedAt: '2026-12-03T00:00:00.000Z',",
      "}, 'SIGINT', () => ({ found: false }));",
      'console.log(`status=${status}`);',
      'console.log(`unlinkCalls=${unlinkCalls}`);',
      '',
    ].join('\n'),
  );
  return path;
}

test('SIGINT cleanup reports a quarantined symlink whose unlink fails', () => {
  const { outRoot, runDir, codex } = stoppedRun();
  const operator = mkdtempSync(join(tmpdir(), 'operator-'));
  try {
    rmSync(codex, { recursive: true });
    writeFileSync(join(operator, 'auth.json'), '{"tok":"operator"}\n');
    writeFileSync(join(operator, 'config.toml'), SEEDED_CONFIG);
    chmodSync(operator, 0o750);
    symlinkSync(operator, codex);

    const proc = Bun.spawnSync(
      ['bun', unlinkFailingDriver(outRoot), outRoot, runDir],
      { env: envSnapshot() },
    );
    expect(proc.exitCode, proc.stderr.toString()).toBe(0);
    const stdout = proc.stdout.toString();

    expect(stdout).toContain('status=1');
    expect(stdout).toContain('unlinkCalls=1');
    const verdict = JSON.parse(
      readFileSync(join(runDir, 'verdict.json'), 'utf8'),
    );
    expect(verdict.final).toBe('indeterminate');
    expect(verdict.error.stage).toBe('teardown');
    expect(verdict.error.message).toContain('quarantined at');
    expect(verdict.error.message).toContain('EACCES');
    // The move succeeded: the link left home/ and sits, unremoved, in the
    // quarantine, still pointing at the untouched operator directory.
    expect(existsSync(codex)).toBe(false);
    const residue = readdirSync(runDir).filter((n) =>
      n.startsWith('.codex-quarantine'),
    );
    expect(residue).toHaveLength(1);
    expect(readlinkSync(join(runDir, residue[0] ?? ''))).toBe(operator);
    expect(statSync(operator).mode & 0o777).toBe(0o750);
    expect(readFileSync(join(operator, 'auth.json'), 'utf8')).toBe(
      '{"tok":"operator"}\n',
    );
    expect(readFileSync(join(operator, 'config.toml'), 'utf8')).toBe(
      SEEDED_CONFIG,
    );
  } finally {
    rmSync(outRoot, { recursive: true, force: true });
    rmSync(operator, { recursive: true, force: true });
  }
});

function readVerdict(runDir: string) {
  return JSON.parse(readFileSync(join(runDir, 'verdict.json'), 'utf8'));
}

function writeLogin(codex: string): string {
  const auth = join(codex, 'auth.json');
  writeFileSync(auth, '{"tok":"secret"}\n');
  return auth;
}

test('stopRunOnSigint stops the agent before removing the login', () => {
  const { outRoot, runDir, codex } = stoppedRun();
  const auth = writeLogin(codex);
  const loginWhenCalled: boolean[] = [];

  const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', () => {
    loginWhenCalled.push(existsSync(auth));
    return { found: true, stopped: true };
  });

  expect(loginWhenCalled).toEqual([true]);
  expect(existsSync(auth)).toBe(false);
  expect(status).toBe(2);
});

test('stopRunOnSigint keeps the login when the agent survives', () => {
  const { outRoot, runDir, codex } = stoppedRun();
  const auth = writeLogin(codex);

  const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', () => ({
    found: true,
    stopped: false,
    alive: [4242, 4243],
  }));

  expect(existsSync(auth)).toBe(true);
  expect(status).toBe(1);
  const { error } = readVerdict(runDir);
  expect(error.stage).toBe('teardown');
  expect(error.message).toBe(
    `Coding-Agent still running after SIGKILL (process groups 4242,4243); Codex login left at ${codex}`,
  );
});

test('stopRunOnSigint keeps the login when the agent cannot be inspected', () => {
  const { outRoot, runDir, codex } = stoppedRun();
  const auth = writeLogin(codex);

  const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', () => ({
    found: 'unknown',
    reason: 'list-panes failed',
  }));

  expect(existsSync(auth)).toBe(true);
  expect(status).toBe(1);
  const { error } = readVerdict(runDir);
  expect(error.stage).toBe('teardown');
  expect(error.message).toBe(
    `could not confirm the Coding-Agent stopped (list-panes failed); Codex login left at ${codex}`,
  );
});

test('stopRunOnSigint removes the login when no server exists', () => {
  const { outRoot, runDir, codex } = stoppedRun();
  const auth = writeLogin(codex);

  const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', noAgent);

  expect(existsSync(auth)).toBe(false);
  expect(status).toBe(2);
  expect(readVerdict(runDir).error.stage).toBe('stopped');
});

// The agent can remove what is in the run directory, so an absent scratch
// directory proves nothing about its processes.
test('a run with no scratch directory still asks tmux', () => {
  const run = (answer: AgentStop) => {
    const { outRoot, runDir, codex } = stoppedRun();
    const auth = writeLogin(codex);
    const asked: string[] = [];
    const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', (dir) =>
      defaultStopAgent(dir, (d) => {
        asked.push(d);
        return answer;
      }),
    );
    expect(asked).toEqual([runDir]);
    return { status, login: existsSync(auth) };
  };

  expect(run({ found: false })).toEqual({ status: 2, login: false });
  expect(run({ found: true, stopped: false, alive: [9] })).toEqual({
    status: 1,
    login: true,
  });
});

test('a surviving agent without a Codex home is a teardown failure without a login claim', () => {
  const { outRoot, runDir, codex } = stoppedRun();
  rmSync(codex, { recursive: true });

  const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', () => ({
    found: true,
    stopped: false,
    alive: [7],
  }));

  expect(status).toBe(1);
  const { error } = readVerdict(runDir);
  expect(error.stage).toBe('teardown');
  expect(error.message).toContain('7');
  expect(error.message).not.toContain('Codex login left');
});

test('a stopAgent that throws is an inspection failure', () => {
  const { outRoot, runDir, codex } = stoppedRun();
  const auth = writeLogin(codex);
  mkdirSync(join(runDir, 'gauntlet-agent', 'results', 'a', 'scratch'), {
    recursive: true,
  });

  const status = stopRunOnSigint(outRoot, runDir, ID, 'SIGINT', (dir) =>
    defaultStopAgent(dir, () => {
      throw new Error('tmux exploded');
    }),
  );

  expect(existsSync(auth)).toBe(true);
  expect(status).toBe(1);
  const { error } = readVerdict(runDir);
  expect(error.message).toContain('could not confirm the Coding-Agent stopped');
  expect(error.message).toContain('tmux exploded');
});
