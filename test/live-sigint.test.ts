import { expect, test } from 'bun:test';
import { spawn, spawnSync } from 'node:child_process';
import {
  closeSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readdirSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { userInfo } from 'node:os';
import { join, resolve } from 'node:path';
import {
  listGauntletSocketsStrict,
  NO_SERVER,
} from '../src/agents/agy-teardown.ts';
import { FinalVerdictSchema } from '../src/contracts/verdict.ts';
import { parseRunDirName } from '../src/dashboard/scan.ts';
import { envSnapshot, getEnv } from '../src/env.ts';

// cli-run-sigint.test.ts with the real Gauntlet and a real Claude Code. The stop
// relies on Gauntlet having no signal handler in a single-pass run, which a mock
// cannot show: one that gains a handler and stays alive fails here. It calls
// model APIs, so it is opt-in; docs/manual-testing.md says how to run it.

const REPO = resolve(import.meta.dir, '..');
const AGENT = 'claude-auto';
const READY_MS = 120_000;
const EXIT_MS = 60_000;
// The CLI exits without waiting for the Gauntlet it signalled. Also the wait for
// a server that the cleanup kills.
const GONE_MS = 5000;

interface Proc {
  readonly pid: number;
  readonly ppid: number;
  readonly pgid: number;
  readonly started: string;
  readonly command: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

async function pollFor<T>(
  predicate: () => T | undefined,
  deadlineMs: number,
): Promise<T | undefined> {
  const end = Date.now() + deadlineMs;
  for (;;) {
    const v = predicate();
    if (v !== undefined || Date.now() >= end) {
      return v;
    }
    await sleep(250);
  }
}

function processes(): Proc[] {
  const r = spawnSync(
    'ps',
    ['-axo', 'pid=,ppid=,pgid=,lstart=,command='],
    // The start time is five words in the C locale only.
    {
      encoding: 'utf8',
      env: { ...envSnapshot(), LC_ALL: 'C' },
      maxBuffer: 64 * 1024 * 1024,
    },
  );
  if (r.status !== 0) {
    throw new Error(`ps failed: ${r.stderr}`);
  }
  const rows: Proc[] = [];
  for (const line of r.stdout.split('\n')) {
    const [, pid, ppid, pgid, started = '', command = ''] =
      /^\s*(\d+)\s+(\d+)\s+(\d+)\s+((?:\S+\s+){4}\S+)\s+(.*)$/.exec(line) ?? [];
    if (pid !== undefined) {
      const ids = { pid: Number(pid), ppid: Number(ppid), pgid: Number(pgid) };
      rows.push({ ...ids, started, command });
    }
  }
  return rows;
}

// The start time keeps a reused pid out.
function identity(p: Proc): string {
  return `${p.pid} ${p.started}`;
}

// Those of `recorded` that still run.
function stillAlive(recorded: ReadonlyMap<string, Proc>): Proc[] {
  const now = new Set(processes().map(identity));
  return [...recorded.values()].filter((p) => now.has(identity(p)));
}

function descendants(root: number, rows: readonly Proc[]): Proc[] {
  const tree = new Set([root]);
  // The iteration also visits the pids it adds, so it reaches every depth.
  for (const pid of tree) {
    for (const row of rows) {
      if (row.ppid === pid) {
        tree.add(row.pid);
      }
    }
  }
  return rows.filter((row) => tree.has(row.pid));
}

function killGroup(pgid: number): void {
  try {
    process.kill(-pgid, 'SIGKILL');
  } catch (error) {
    // The group has just died. Throwing here would hide the failure that
    // brought the test here.
    const { code } = error as NodeJS.ErrnoException;
    if (code !== 'EPERM' && code !== 'ESRCH') {
      throw error;
    }
  }
}

// Asks the servers of one private socket directory and no other.
function privateTmux(tmuxTmpdir: string) {
  const env = { ...envSnapshot(), TMUX_TMPDIR: tmuxTmpdir };
  const run = (name: string, ...args: string[]) =>
    spawnSync('tmux', ['-L', name, ...args], {
      encoding: 'utf8',
      env,
      timeout: 5000,
    });
  const names = (): string[] => {
    const dir = join(tmuxTmpdir, `tmux-${userInfo().uid}`);
    const listing = listGauntletSocketsStrict(dir);
    if (!listing.ok) {
      throw new Error(listing.reason);
    }
    return listing.names;
  };
  const gone = (name: string): boolean => {
    const r = run(name, 'list-sessions');
    return r.status !== 0 && NO_SERVER.test((r.stderr ?? '').trim());
  };
  return {
    panePids: (): number[] =>
      names().flatMap((name) => {
        const r = run(name, 'list-panes', '-a', '-F', '#{pane_pid}');
        return r.status === 0 ? r.stdout.trim().split('\n').map(Number) : [];
      }),
    // The servers that are not proven gone: a query that fails in any other way,
    // a timeout included, counts as a live server. It is asked twice, as in
    // stopRunTmuxServer, because one that is just exiting gives such an answer.
    notGone: (): string[] =>
      names().filter((name) => !gone(name) && !gone(name)),
    killServer: (name: string): void => {
      run(name, 'kill-server');
    },
  };
}

test.skipIf(getEnv('QUORUM_LIVE_SIGINT') !== '1')(
  'Ctrl-C stops a run under the real Gauntlet',
  async () => {
    // In /tmp, because macOS's per-user temporary directory is so long that a
    // tmux socket below it can pass the 104-byte limit of a socket path.
    const base = mkdtempSync('/tmp/quorum-live-sigint-');
    const outRoot = join(base, 'out');
    const tmuxTmpdir = join(base, 'tmux');
    mkdirSync(tmuxTmpdir);
    const tmux = privateTmux(tmuxTmpdir);
    const logPath = join(base, 'cli.log');
    const log = openSync(logPath, 'w');
    const child = spawn(
      'bun',
      [
        join(REPO, 'src', 'cli', 'index.ts'),
        'run',
        join(REPO, 'scenarios', '00-quorum-smoke-hello-world'),
        '--coding-agent',
        AGENT,
        '--coding-agents-dir',
        join(REPO, 'coding-agents'),
        '--out-root',
        outRoot,
      ],
      {
        env: { ...envSnapshot(), TMUX_TMPDIR: tmuxTmpdir },
        stdio: ['ignore', log, log],
        detached: true,
      },
    );
    closeSync(log);
    const exited = new Promise<number | null>((resolveExit, reject) => {
      child.on('exit', resolveExit);
      child.on('error', reject);
    });
    const cliRunning = (): boolean =>
      child.exitCode === null && child.signalCode === null;
    const recorded = new Map<string, Proc>();
    const record = (rows: readonly Proc[]): void => {
      for (const row of rows) {
        recorded.set(identity(row), row);
      }
    };

    try {
      const gauntlet = await pollFor(() => {
        if (!cliRunning()) {
          throw new Error(
            `quorum exited before the agent started:\n${readFileSync(logPath, 'utf8')}`,
          );
        }
        const panePids = tmux.panePids();
        const rows = processes();
        // Recorded on every poll, so that the cleanup knows them when the CLI
        // dies before the agent starts. All depths, because a launcher can exit
        // on SIGINT and leave the real Gauntlet behind.
        const belowCli = descendants(child.pid ?? -1, rows).filter(
          (row) => row.pid !== child.pid,
        );
        record(belowCli);
        const agent = panePids
          .flatMap((pid) => descendants(pid, rows))
          .find((row) => /^(?:\S*\/)?claude(?:\s|$)/.test(row.command));
        if (agent === undefined) {
          return undefined;
        }
        const panes = rows.filter((row) => panePids.includes(row.pid));
        record([...panes, agent]);
        // While the agent runs, Gauntlet is the CLI's only child.
        return belowCli.filter((row) => row.ppid === child.pid);
      }, READY_MS);
      if (gauntlet === undefined) {
        throw new Error(
          `no agent process after ${READY_MS} ms; the run is in ${base}`,
        );
      }
      expect(gauntlet).toHaveLength(1);

      child.kill('SIGINT');
      const code = await Promise.race([
        exited,
        sleep(EXIT_MS).then(() => `no exit within ${EXIT_MS} ms`),
      ]);
      expect(code).toBe(2);

      const runDirs = readdirSync(outRoot).filter(
        (name) => parseRunDirName(name, [AGENT]) !== null,
      );
      expect(runDirs).toHaveLength(1);
      const verdict = FinalVerdictSchema.parse(
        JSON.parse(
          readFileSync(join(outRoot, runDirs[0] ?? '', 'verdict.json'), 'utf8'),
        ),
      );
      expect(verdict.final).toBe('indeterminate');
      expect(verdict.error?.stage).toBe('stopped');

      expect(tmux.notGone()).toEqual([]);
      await pollFor(
        () => (stillAlive(recorded).length === 0 ? true : undefined),
        GONE_MS,
      );
      expect(stillAlive(recorded)).toEqual([]);
    } finally {
      // Once the CLI has exited, its group id is known to be this run's only
      // while a recorded process is still in the group.
      const pgid = child.pid;
      if (
        pgid !== undefined &&
        (cliRunning() || stillAlive(recorded).some((p) => p.pgid === pgid))
      ) {
        killGroup(pgid);
      }
      await exited;
      for (const name of tmux.notGone()) {
        tmux.killServer(name);
      }
      const cleaned = await pollFor(
        () => (tmux.notGone().length === 0 ? true : undefined),
        GONE_MS,
      );
      if (cleaned === undefined) {
        // Printed, because throwing here would hide the failure that led here.
        process.stderr.write(`tmux server left in ${tmuxTmpdir}?\n`);
      }
    }
    // Only after a pass: a failed run is needed to find out why. It is not kept
    // otherwise, because a run home can hold the agent's API key.
    rmSync(base, { recursive: true, force: true });
  },
  300_000,
);
