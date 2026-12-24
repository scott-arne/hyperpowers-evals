import { expect, test } from 'bun:test';
import { type ChildProcess, spawn, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir, userInfo } from 'node:os';
import { join, resolve } from 'node:path';
import { FinalVerdictSchema } from '../src/contracts/verdict.ts';
import { parseRunDirName } from '../src/dashboard/scan.ts';

// Receiver side of the graceful-stop chain (the dashboard Stop button's
// load-bearing path): `quorum run` under SIGINT must forward the signal to the
// gauntlet child, write a stopped (indeterminate) verdict so the cell resolves
// instead of vanishing under the dead-pid rule, and exit 2. The pure pieces
// (buildStoppedVerdict / writeStoppedVerdict) are covered in
// runner-stopped.test.ts; this goes one level up and drives the real CLI under
// the mock gauntlet's `hang` fixture, then signals it.

const CLI = resolve(import.meta.dir, '..', 'src', 'cli', 'index.ts');
const MOCK = resolve(import.meta.dir, 'mock-gauntlet');
// The REAL coding-agents/ dir (same rationale as cli-run.test.ts): a claude run
// requires claude-context/ + claude.project-prompt.md, which only live here.
const REAL_CODING_AGENTS = resolve(import.meta.dir, '..', 'coding-agents');
// The coding agent both runs below pass to `quorum run`; also the agent name
// parseRunDirName needs to recognize a run directory.
const AGENT = 'claude';

function scenario(): string {
  const scn = mkdtempSync(join(tmpdir(), 'scn-sigint-'));
  writeFileSync(
    join(scn, 'story.md'),
    '---\nquorum_max_time: 1m\n---\nDo the thing.',
  );
  writeFileSync(join(scn, 'setup.sh'), '#!/usr/bin/env bash\n:\n');
  chmodSync(join(scn, 'setup.sh'), 0o755);
  writeFileSync(join(scn, 'checks.sh'), 'pre() { :; }\npost() { :; }\n');
  return scn;
}

// Resolve, then sleep, then resolve again — a poll tick.
function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// Poll `predicate` until it returns a non-undefined value or the deadline
// passes; returns the value or undefined on timeout. Deterministic readiness
// without a fixed-sleep race.
async function pollFor<T>(
  predicate: () => T | undefined,
  deadlineMs: number,
  stepMs = 25,
): Promise<T | undefined> {
  const end = Date.now() + deadlineMs;
  for (;;) {
    const v = predicate();
    if (v !== undefined) {
      return v;
    }
    if (Date.now() >= end) {
      return undefined;
    }
    await sleep(stepMs);
  }
}

// The single child dir of `outRoot` that holds the hang marker the mock writes,
// or undefined while none does yet. The marker is the runDir (the mock's
// --project-dir) and carries the mock's pid.
function hangRunDir(outRoot: string): string | undefined {
  if (!existsSync(outRoot)) {
    return undefined;
  }
  for (const name of readdirSync(outRoot)) {
    const dir = join(outRoot, name);
    if (existsSync(join(dir, 'mock-gauntlet-hang.pid'))) {
      return dir;
    }
  }
  return undefined;
}

// True once the OS reports no process for `pid` (kill(pid, 0) -> ESRCH).
function pidGone(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return false;
  } catch {
    return true;
  }
}

// The real CLI on `scenario()`. TMUX_TMPDIR is private: the stop asks every
// `gauntlet-*` server in the socket directory, and one of another run on this
// host that does not answer would change the exit status. `env` can replace any
// of these. The CLI leads a process group, so a test can signal the group as a
// terminal's Ctrl-C does, and `reap` can end the mock gauntlet with the CLI.
function startRun(
  outRoot: string,
  {
    args = [],
    env = {},
  }: {
    args?: string[];
    env?: Record<string, string>;
  } = {},
) {
  const child = spawn(
    'bun',
    [
      CLI,
      'run',
      scenario(),
      '--coding-agent',
      AGENT,
      '--coding-agents-dir',
      REAL_CODING_AGENTS,
      '--out-root',
      outRoot,
      ...args,
    ],
    {
      env: {
        ...process.env,
        PATH: `${MOCK}:${process.env['PATH'] ?? ''}`,
        ANTHROPIC_API_KEY: 'sk-test',
        SUPERPOWERS_ROOT: mkdtempSync(join(tmpdir(), 'sproot-')),
        TMUX_TMPDIR: mkdtempSync(join(tmpdir(), 'tmux-')),
        MOCK_GAUNTLET_FIXTURE: 'hang',
        ...env,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: true,
    },
  );
  const exited = new Promise<number | null>((resolveExit) => {
    child.on('exit', (code) => resolveExit(code));
  });
  return { child, exited };
}

// The CLI and its mock gauntlet outlive a test body that throws before its first
// signal; kill their group. Not once the CLI has exited: its pid, and so the
// group id, may belong to another process by then.
async function reap(
  child: ChildProcess,
  exited: Promise<number | null>,
): Promise<void> {
  if (
    child.pid !== undefined &&
    child.exitCode === null &&
    child.signalCode === null
  ) {
    try {
      process.kill(-child.pid, 'SIGKILL');
    } catch (error) {
      // The CLI has just died and its exit event is still pending. Throwing
      // here would hide the failure that brought the test here.
      const { code } = error as NodeJS.ErrnoException;
      if (code !== 'EPERM' && code !== 'ESRCH') {
        throw error;
      }
    }
  }
  await exited;
}

// Shared by the SIGINT and SIGTERM tests: the launcher forwards SIGTERM when
// it is stopped, so quorum must write the same stopped verdict for both.
// `count` sends the signal that many times back to back: a stop sent to the
// launcher's process group reaches quorum two or three times (directly, via
// `bun run`, and via the launcher's trap), and a repeat must not kill quorum
// before the stopped verdict is written.
async function runStopsOnSignal(
  signal: 'SIGINT' | 'SIGTERM',
  count = 1,
): Promise<void> {
  const outRoot = mkdtempSync(join(tmpdir(), `out-${signal.toLowerCase()}-`));
  const { child, exited } = startRun(outRoot);

  try {
    // Wait until the runner is parked mid-invokeGauntlet (phase `agent`, a live
    // gauntlet child): the mock writes its marker only after it has entered hang
    // mode and installed its own SIGINT handler. Polling the marker is the
    // race-free readiness gate.
    const runDir = await pollFor(() => hangRunDir(outRoot), 30_000);
    expect(runDir).toBeDefined();
    if (runDir === undefined) {
      throw new Error('mock gauntlet never reached hang mode');
    }

    // The phase the runner owns at this point is `agent` (it writes phase.json
    // `agent` right before invokeGauntlet) — a second, independent confirmation
    // that we are signaling at the right moment.
    const phaseRaw = readFileSync(join(runDir, 'phase.json'), 'utf8');
    expect(JSON.parse(phaseRaw).phase).toBe('agent');

    const mockPid = Number.parseInt(
      readFileSync(join(runDir, 'mock-gauntlet-hang.pid'), 'utf8').trim(),
      10,
    );
    expect(Number.isInteger(mockPid)).toBe(true);
    expect(mockPid).toBeGreaterThan(0);

    // provenance.json sits where the Coding-Agent can write. Forge it before
    // the signal: the stopped verdict must carry the runner's own capture.
    const captured = JSON.parse(
      readFileSync(join(runDir, 'provenance.json'), 'utf8'),
    );
    writeFileSync(
      join(runDir, 'provenance.json'),
      JSON.stringify({
        evals_commit: 'f'.repeat(40),
        evals_clean: true,
        gauntlet: { path: null, checkout: null, commit: null, clean: null },
      }),
    );

    // Signal the CLI. The handler forwards the signal to the gauntlet child,
    // writes the stopped verdict, and exits 2.
    for (let i = 0; i < count; i++) {
      child.kill(signal);
    }

    const code = await exited;
    expect(code).toBe(2);

    // verdict.json: indeterminate, error.stage stopped, identity stamped.
    const verdictPath = join(runDir, 'verdict.json');
    expect(existsSync(verdictPath)).toBe(true);
    const verdict = FinalVerdictSchema.parse(
      JSON.parse(readFileSync(verdictPath, 'utf8')),
    );
    expect(verdict.final).toBe('indeterminate');
    expect(verdict.error?.stage).toBe('stopped');
    expect(verdict.error?.message).toBe(`run interrupted by ${signal}`);
    // Identity is stamped on the stopped verdict (the scenario dir's name, the
    // agent, and the run-start time the CLI shares with the happy path).
    const {
      scenario: scn,
      coding_agent: agent,
      started_at: startedAt,
    } = verdict;
    expect(typeof scn).toBe('string');
    expect(scn).not.toBe('');
    expect(agent).toBe('claude');
    expect(typeof startedAt).toBe('string');
    expect(startedAt).not.toBe('');
    // The stopped verdict carries the runner's in-memory capture, not the
    // forged file.
    expect(verdict.provenance).toEqual(captured);

    // No orphaned mock gauntlet: the forwarded signal terminated it. Bounded
    // poll — the child's exit is asynchronous after the forward.
    const gone = await pollFor(
      () => (pidGone(mockPid) ? true : undefined),
      10_000,
    );
    expect(gone).toBe(true);

    // The mock handles both signals and records the one it got, so a runner
    // that forwarded a different terminating signal fails here.
    expect(
      readFileSync(join(runDir, 'mock-gauntlet-hang.signal'), 'utf8').trim(),
    ).toBe(signal);
  } finally {
    await reap(child, exited);
  }
}

test('quorum run forwards SIGINT and writes a stopped verdict (exit 2)', async () => {
  await runStopsOnSignal('SIGINT');
}, 60_000);

test('quorum run forwards SIGTERM and writes a stopped verdict (exit 2)', async () => {
  await runStopsOnSignal('SIGTERM');
}, 60_000);

test('SIGTERM repeated back to back (a group stop) still leaves the stopped verdict (exit 2)', async () => {
  await runStopsOnSignal('SIGTERM', 3);
}, 60_000);

test('SIGINT mid-sequence stops the run and stamps the interrupted trial', async () => {
  const outRoot = mkdtempSync(join(tmpdir(), 'out-sigint-seq-'));
  const counter = join(mkdtempSync(join(tmpdir(), 'ctr-')), 'n');
  const { child, exited } = startRun(outRoot, {
    args: ['--repeat', '3'],
    env: {
      MOCK_GAUNTLET_FIXTURE: 'fail-no-usage',
      MOCK_GAUNTLET_COUNTER: counter,
      MOCK_GAUNTLET_HANG_AFTER: '1',
    },
  });
  let stdout = '';
  child.stdout.on('data', (d: Buffer) => {
    stdout += d.toString();
  });

  try {
    // Trial 1 runs the real fixture to completion; trial 2 parks and drops the
    // marker. Polling the marker is the race-free readiness gate.
    const hangDir = await pollFor(() => hangRunDir(outRoot), 60_000);
    expect(hangDir).toBeDefined();
    if (hangDir === undefined) {
      throw new Error('mock gauntlet never reached hang mode on trial 2');
    }

    child.kill('SIGINT');
    expect(await exited).toBe(2);

    // Trial 3 never started: exactly two run dirs exist. The out-root also
    // holds the agents' workspaces/ tree, so only names that parse as a run
    // directory count.
    const runDirs = readdirSync(outRoot).filter(
      (n) => parseRunDirName(n, [AGENT]) !== null,
    );
    expect(runDirs).toHaveLength(2);

    // The interrupted trial's verdict is stopped AND placed in the sequence.
    const stopped = FinalVerdictSchema.parse(
      JSON.parse(readFileSync(join(hangDir, 'verdict.json'), 'utf8')),
    );
    expect(stopped.final).toBe('indeterminate');
    expect(stopped.error?.stage).toBe('stopped');
    expect(stopped.trial).toEqual({ index: 2, count: 3 });

    // The completed trial kept its own stamp.
    const doneDir = runDirs
      .map((n) => join(outRoot, n))
      .find((d) => d !== hangDir) as string;
    const done = FinalVerdictSchema.parse(
      JSON.parse(readFileSync(join(doneDir, 'verdict.json'), 'utf8')),
    );
    expect(done.trial).toEqual({ index: 1, count: 3 });

    // One run-id line (trial 1). Trial 2 never returned, and the handler exits
    // before any vector is printed.
    expect(
      stdout.split('\n').filter((l) => l.startsWith('run-id: ')),
    ).toHaveLength(1);
    expect(stdout).not.toContain('trials:');
  } finally {
    await reap(child, exited);
  }
}, 120_000);

function readError(runDir: string) {
  const path = join(runDir, 'verdict.json');
  return FinalVerdictSchema.parse(JSON.parse(readFileSync(path, 'utf8'))).error;
}

async function waitForHang(outRoot: string): Promise<string> {
  const runDir = await pollFor(() => hangRunDir(outRoot), 30_000);
  if (runDir === undefined) {
    throw new Error('mock gauntlet never reached hang mode');
  }
  return runDir;
}

// A terminal's Ctrl-C reaches quorum's whole process group, and the stop's own
// tmux and ps calls must not be in it: one killed by a repeated Ctrl-C has no
// answer, so the Codex login would stay. The `tmux` stub says when it has
// started and answers only after the second signal.
test('a second Ctrl-C during the stop leaves its tmux call alone (exit 2)', async () => {
  const outRoot = mkdtempSync(join(tmpdir(), 'out-sigint-twice-'));
  const sockets = mkdtempSync(join(tmpdir(), 'tmux-'));
  const socketDir = join(sockets, `tmux-${userInfo().uid}`);
  mkdirSync(socketDir);
  writeFileSync(join(socketDir, 'gauntlet-1-stub'), '');
  const stub = mkdtempSync(join(tmpdir(), 'stub-'));
  const started = join(stub, 'started');
  const release = join(stub, 'release');
  writeFileSync(
    join(stub, 'tmux'),
    [
      '#!/bin/bash',
      `: > '${started}'`,
      // Bounded, so that a stub outside the group cannot outlive a failed test.
      `for _ in {1..200}; do [ -e '${release}' ] && break; sleep 0.05; done`,
      'echo "no server running on stub" >&2',
      'exit 1',
      '',
    ].join('\n'),
  );
  chmodSync(join(stub, 'tmux'), 0o755);
  // Start the stub once here: the first start of a new script can take seconds on
  // a loaded host, and the stop gives each tmux call 5 s.
  writeFileSync(release, '');
  spawnSync(join(stub, 'tmux'));
  expect(existsSync(started)).toBe(true);
  rmSync(started);
  rmSync(release);
  const { child, exited } = startRun(outRoot, {
    env: {
      PATH: `${stub}:${MOCK}:${process.env['PATH'] ?? ''}`,
      TMUX_TMPDIR: sockets,
    },
  });
  try {
    const runDir = await waitForHang(outRoot);
    const { pid } = child;
    if (pid === undefined) {
      throw new Error('the CLI has no pid');
    }
    expect(existsSync(started)).toBe(false);
    process.kill(-pid, 'SIGINT');
    const asked = await pollFor(
      () => (existsSync(started) ? true : undefined),
      10_000,
    );
    expect(asked).toBe(true);
    process.kill(-pid, 'SIGINT');
    writeFileSync(release, '');

    expect(await exited).toBe(2);
    expect(readError(runDir)).toEqual({
      stage: 'stopped',
      message: 'run interrupted by SIGINT',
    });
  } finally {
    writeFileSync(release, '');
    await reap(child, exited);
  }
}, 60_000);

// The CLI passes no `stopAgent`, so this is the test that its default inspects
// tmux: with a socket directory it cannot look into, the stop is not confirmed.
test('SIGINT reports a stop that tmux could not confirm (exit 1)', async () => {
  const outRoot = mkdtempSync(join(tmpdir(), 'out-sigint-unknown-'));
  const missing = join(mkdtempSync(join(tmpdir(), 'tmux-')), 'missing');
  const { child, exited } = startRun(outRoot, {
    env: { TMUX_TMPDIR: missing },
  });
  try {
    const runDir = await waitForHang(outRoot);
    child.kill('SIGINT');
    expect(await exited).toBe(1);
    const error = readError(runDir);
    expect(error?.stage).toBe('teardown');
    expect(error?.message).toContain(
      'could not confirm the Coding-Agent stopped',
    );
  } finally {
    await reap(child, exited);
  }
}, 60_000);
