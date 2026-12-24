import { describe, expect, test } from 'bun:test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  groupAlive,
  killRunTmuxServer,
  listGauntletSocketsStrict,
  type SocketListing,
  stopRunTmuxServer,
} from '../src/agents/agy-teardown.ts';
import type {
  CommandResult,
  CommandRunner,
} from '../src/agents/command-runner.ts';
import { makeTempHome } from './provision-helpers.ts';

// A CommandRunner that records every tmux invocation and answers list-panes for
// a named socket from a canned pane->stdout map. Mirrors the Python
// test_agy_teardown.py make_runner injection.
function makeRunner(panes: Record<string, string>): {
  runner: CommandRunner;
  calls: string[][];
} {
  const calls: string[][] = [];
  const runner: CommandRunner = {
    run(command: string, args: readonly string[]): CommandResult {
      calls.push([command, ...args]);
      let stdout = '';
      if (args.includes('list-panes')) {
        const name = args[1] ?? ''; // ['-L', <name>, 'list-panes', ...]
        stdout = panes[name] ?? '';
      }
      return { status: 0, stdout, stderr: '' };
    },
  };
  return { runner, calls };
}

describe('killRunTmuxServer', () => {
  test('kills the server whose pane started in the scratch dir', () => {
    const { home, cleanup } = makeTempHome();
    try {
      const scratch = join(home.workdir, 'gauntlet-agent', 'scratch');
      mkdirSync(scratch, { recursive: true });
      const { runner, calls } = makeRunner({
        'gauntlet-1-aaaaaa': '/some/other/scratch\n',
        'gauntlet-2-bbbbbb': `${scratch}\n`,
      });
      const killed = killRunTmuxServer(scratch, {
        runner,
        listSockets: () => ['gauntlet-1-aaaaaa', 'gauntlet-2-bbbbbb'],
      });
      expect(killed).toBe(true);
      expect(calls).toContainEqual([
        'tmux',
        '-L',
        'gauntlet-2-bbbbbb',
        'kill-server',
      ]);
      expect(calls).not.toContainEqual([
        'tmux',
        '-L',
        'gauntlet-1-aaaaaa',
        'kill-server',
      ]);
    } finally {
      cleanup();
    }
  });

  test('no gauntlet sockets returns false', () => {
    const { home, cleanup } = makeTempHome();
    try {
      const killed = killRunTmuxServer(home.workdir, {
        runner: { run: () => ({ status: 0, stdout: '', stderr: '' }) },
        listSockets: () => [],
      });
      expect(killed).toBe(false);
    } finally {
      cleanup();
    }
  });

  test('does not false-match a sibling dir (resolved-path equality)', () => {
    const { home, cleanup } = makeTempHome();
    try {
      const scratch = join(home.workdir, 'gauntlet-agent', 'scratch');
      mkdirSync(scratch, { recursive: true });
      const sibling = join(home.workdir, 'gauntlet-agent', 'scratch-extra');
      mkdirSync(sibling, { recursive: true });
      const { runner, calls } = makeRunner({
        'gauntlet-1-aaaaaa': `${sibling}\n`,
      });
      const killed = killRunTmuxServer(scratch, {
        runner,
        listSockets: () => ['gauntlet-1-aaaaaa'],
      });
      expect(killed).toBe(false);
      expect(calls).not.toContainEqual([
        'tmux',
        '-L',
        'gauntlet-1-aaaaaa',
        'kill-server',
      ]);
    } finally {
      cleanup();
    }
  });

  test('matches a pane path by realpath across a symlinked scratch dir', () => {
    // The antigravity visible-workspace lives under tmpdir(); on macOS
    // /tmp -> /private/tmp, so tmux may report the realpath while quorum holds
    // the symlinked path (or vice versa). The kill must still fire. resolve()
    // is purely lexical and would miss this; realpath resolution must not.
    const base = mkdtempSync(join(realpathSync(tmpdir()), 'agy-teardown-'));
    try {
      const realScratch = join(base, 'real-scratch');
      mkdirSync(realScratch, { recursive: true });
      const linkScratch = join(base, 'link-scratch');
      symlinkSync(realScratch, linkScratch);

      // quorum holds the symlinked path; tmux reports the realpath.
      const { runner, calls } = makeRunner({
        'gauntlet-1-aaaaaa': `${realScratch}\n`,
      });
      const killed = killRunTmuxServer(linkScratch, {
        runner,
        listSockets: () => ['gauntlet-1-aaaaaa'],
      });
      expect(killed).toBe(true);
      expect(calls).toContainEqual([
        'tmux',
        '-L',
        'gauntlet-1-aaaaaa',
        'kill-server',
      ]);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('stops at the first match and never queries later sockets', () => {
    const { home, cleanup } = makeTempHome();
    try {
      const scratch = join(home.workdir, 'gauntlet-agent', 'scratch');
      mkdirSync(scratch, { recursive: true });
      const { runner, calls } = makeRunner({
        'gauntlet-1-aaaaaa': `${scratch}\n`,
        'gauntlet-2-bbbbbb': '/some/other/path\n',
      });
      const killed = killRunTmuxServer(scratch, {
        runner,
        listSockets: () => ['gauntlet-1-aaaaaa', 'gauntlet-2-bbbbbb'],
      });
      expect(killed).toBe(true);
      const listPanesTargets = calls
        .filter((c) => c.includes('list-panes'))
        .map((c) => c[2]);
      expect(listPanesTargets).not.toContain('gauntlet-2-bbbbbb');
    } finally {
      cleanup();
    }
  });
});

// A run directory that does not exist: matching must not depend on the disk.
const RUN_DIR = '/nonexistent-evals/results/run-1';
const STARTED_HERE = `${RUN_DIR}/gauntlet-agent/results/x/scratch\n`;
const SERVER = 'gauntlet-1-aaaaaa';
const OTHER_SERVER = 'gauntlet-2-bbbbbb';

interface FakeServer {
  readonly start?: Partial<CommandResult>;
  readonly pid?: Partial<CommandResult>;
  readonly kill?: Partial<CommandResult>;
}

// A pane process group. It is gone when its last member is: at `diesAt` on the
// fake clock, or, with `needsKill`, only once SIGKILL reached the group.
interface FakeGroup {
  readonly diesAt?: number;
  readonly needsKill?: boolean;
}

function makeStopWorld(
  servers: Record<string, FakeServer>,
  groups: Record<number, FakeGroup> = {},
) {
  let clock = 0;
  const calls: string[][] = [];
  const probed: number[] = [];
  const signals: { pid: number; signal: string; at: number }[] = [];
  const runner: CommandRunner = {
    run(command: string, args: readonly string[]): CommandResult {
      calls.push([command, ...args]);
      const server = servers[args[1] ?? ''] ?? {};
      let canned = server.kill;
      if (args.includes('list-panes')) {
        canned = args.includes('#{pane_pid}') ? server.pid : server.start;
      }
      return { status: 0, stdout: '', stderr: '', ...canned };
    },
  };
  return {
    calls,
    probed,
    signals,
    now: () => clock,
    opts: {
      runner,
      listSockets: (): SocketListing => ({
        ok: true,
        names: Object.keys(servers),
      }),
      alive: (pid: number): boolean => {
        probed.push(pid);
        const group = groups[pid] ?? {};
        if (group.diesAt !== undefined && clock >= group.diesAt) {
          return false;
        }
        return !(group.needsKill && signals.some((s) => s.pid === pid));
      },
      signalGroup: (pid: number, signal: 'SIGKILL'): void => {
        signals.push({ pid, signal, at: clock });
      },
      now: () => clock,
      sleep: (ms: number): void => {
        clock += ms;
      },
    },
  };
}

function matching(pids: string): FakeServer {
  return { start: { stdout: STARTED_HERE }, pid: { stdout: pids } };
}

function killCall(name: string): string[] {
  return ['tmux', '-L', name, 'kill-server'];
}

function killCalls(calls: string[][]): string[][] {
  return calls.filter((c) => c.includes('kill-server'));
}

const UNINSPECTABLE: FakeServer = {
  start: { status: 1, stderr: 'permission denied\n' },
};

describe('stopRunTmuxServer', () => {
  test('panes that exit after kill-server are stopped without SIGKILL', () => {
    const world = makeStopWorld(
      { [SERVER]: matching('101\n102\n') },
      { 101: { diesAt: 200 }, 102: { diesAt: 200 } },
    );
    expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
      found: true,
      stopped: true,
    });
    expect(world.calls).toContainEqual(killCall(SERVER));
    expect(world.signals).toEqual([]);
  });

  test('a pane that outlives the wait gets SIGKILL to its group', () => {
    const world = makeStopWorld(
      { [SERVER]: matching('101\n') },
      { 101: { needsKill: true } },
    );
    expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
      found: true,
      stopped: true,
    });
    expect(world.signals).toEqual([{ pid: 101, signal: 'SIGKILL', at: 3000 }]);
  });

  test('a group that outlives its pane leader is still alive', () => {
    // The leader is gone long before the deadline; the group probe still reports
    // the other member, so the group is signalled.
    const killable = makeStopWorld(
      { [SERVER]: matching('101\n') },
      { 101: { needsKill: true } },
    );
    expect(stopRunTmuxServer(RUN_DIR, killable.opts)).toEqual({
      found: true,
      stopped: true,
    });
    expect(killable.signals.map((s) => [s.pid, s.signal])).toEqual([
      [101, 'SIGKILL'],
    ]);

    const immortal = makeStopWorld({ [SERVER]: matching('101\n') });
    expect(stopRunTmuxServer(RUN_DIR, immortal.opts)).toEqual({
      found: true,
      stopped: false,
      alive: [101],
    });
  });

  test('the default alive probe checks the process group', async () => {
    const leader = spawn(
      'sh',
      ['-c', 'sleep 30 >/dev/null & echo ready; wait'],
      { detached: true, stdio: ['ignore', 'pipe', 'ignore'] },
    );
    const pgid = leader.pid;
    if (pgid === undefined || pgid <= 1) {
      throw new Error('sh did not start');
    }
    try {
      // The sleep child exists once sh has printed.
      await once(leader.stdout, 'data');
      const exited = once(leader, 'exit');
      process.kill(pgid, 'SIGKILL');
      await exited;
      expect(groupAlive(pgid)).toBe(true);

      process.kill(-pgid, 'SIGKILL');
      // Asynchronous waits, so this process can reap what it must.
      const deadline = Date.now() + 1000;
      while (groupAlive(pgid) && Date.now() < deadline) {
        await Bun.sleep(20);
      }
      expect(groupAlive(pgid)).toBe(false);
    } finally {
      try {
        process.kill(-pgid, 'SIGKILL');
      } catch {
        // The group is already gone.
      }
    }
  });

  test('a pane that outlives both waits is reported alive', () => {
    const world = makeStopWorld({ [SERVER]: matching('101\n') });
    expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
      found: true,
      stopped: false,
      alive: [101],
    });
    expect(world.now()).toBeGreaterThanOrEqual(4000);
  });

  test('no matching server is found: false', () => {
    const world = makeStopWorld({
      [SERVER]: {
        start: {
          stdout: [
            '/some/other/scratch',
            `${RUN_DIR}-2/gauntlet-agent/results/x/scratch`,
            `${RUN_DIR}/gauntlet-agent/results-old/x/scratch`,
            '',
          ].join('\n'),
        },
      },
    });
    expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({ found: false });
    expect(killCalls(world.calls)).toEqual([]);
  });

  test('a pane whose scratch directory was removed still matches', () => {
    const world = makeStopWorld(
      { [SERVER]: matching('101\n') },
      { 101: { diesAt: 100 } },
    );
    expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
      found: true,
      stopped: true,
    });
    expect(world.calls).toContainEqual(killCall(SERVER));
  });

  test('a symlinked run directory matches by either spelling', () => {
    const base = mkdtempSync(join(realpathSync(tmpdir()), 'agy-stop-'));
    try {
      const real = join(base, 'real-run');
      mkdirSync(real);
      const link = join(base, 'link-run');
      symlinkSync(real, link);
      // The pane path does not exist, so only the prefix test can match it.
      for (const started of [real, link]) {
        const world = makeStopWorld(
          {
            [SERVER]: {
              start: {
                stdout: `${started}/gauntlet-agent/results/x/scratch\n`,
              },
              pid: { stdout: '101\n' },
            },
          },
          { 101: { diesAt: 0 } },
        );
        expect(stopRunTmuxServer(link, world.opts)).toEqual({
          found: true,
          stopped: true,
        });
      }
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('a missing socket directory is found: false', () => {
    const base = mkdtempSync(join(tmpdir(), 'agy-stop-'));
    try {
      const listing = listGauntletSocketsStrict(join(base, 'absent'));
      expect(listing).toEqual({ ok: true, names: [] });
      const world = makeStopWorld({});
      expect(
        stopRunTmuxServer(RUN_DIR, {
          ...world.opts,
          listSockets: () => listing,
        }),
      ).toEqual({ found: false });
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('the strict listing returns the sorted gauntlet sockets', () => {
    const base = mkdtempSync(join(tmpdir(), 'agy-stop-'));
    try {
      for (const name of ['gauntlet-2-b', 'default', 'gauntlet-1-a']) {
        writeFileSync(join(base, name), '');
      }
      expect(listGauntletSocketsStrict(base)).toEqual({
        ok: true,
        names: ['gauntlet-1-a', 'gauntlet-2-b'],
      });
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('a stale socket answering no server is found: false', () => {
    for (const stderr of [
      'no server running on /tmp/tmux-501/gauntlet-1-a\n',
      'error connecting to /tmp/tmux-501/gauntlet-1-a (No such file or directory)\n',
      'error connecting to /tmp/tmux-501/gauntlet-1-a (Connection refused)\n',
    ]) {
      const world = makeStopWorld({
        [SERVER]: { start: { status: 1, stderr } },
      });
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({ found: false });
    }
  });

  test('a connect error that does not prove absence is unknown', () => {
    // A live server whose socket was made unreadable answers the first.
    for (const reason of ['Permission denied', 'Operation not permitted']) {
      const world = makeStopWorld({
        [SERVER]: {
          start: {
            status: 1,
            stderr: `error connecting to /tmp/tmux-501/${SERVER} (${reason})\n`,
          },
        },
      });
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
        found: 'unknown',
        reason: expect.stringContaining(reason),
      });
    }
  });

  test('an unreadable socket directory is unknown', () => {
    const base = mkdtempSync(join(tmpdir(), 'agy-stop-'));
    try {
      const file = join(base, 'file');
      writeFileSync(file, '');
      expect(listGauntletSocketsStrict(file).ok).toBe(false);
      // A path below a file fails at stat with ENOTDIR, not ENOENT.
      expect(listGauntletSocketsStrict(join(file, 'below'))).toEqual({
        ok: false,
        reason: expect.stringContaining('ENOTDIR'),
      });
      if (process.getuid?.() !== 0) {
        const locked = join(base, 'locked');
        mkdirSync(locked);
        chmodSync(locked, 0o000);
        try {
          expect(listGauntletSocketsStrict(locked)).toEqual({
            ok: false,
            reason: expect.stringContaining('EACCES'),
          });
        } finally {
          chmodSync(locked, 0o700);
        }
      }
      const world = makeStopWorld({});
      expect(
        stopRunTmuxServer(RUN_DIR, {
          ...world.opts,
          listSockets: () => listGauntletSocketsStrict(file),
        }),
      ).toEqual({ found: 'unknown', reason: expect.stringMatching(/.+/) });
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('a list-panes failing with another message is unknown', () => {
    for (const start of [
      { status: 1, stderr: 'permission denied\n' },
      // A missing tmux or a signalled one: no status at all.
      { status: null, stderr: '' },
    ]) {
      const world = makeStopWorld({ [SERVER]: { start } });
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
        found: 'unknown',
        reason: expect.stringContaining(`${SERVER}: list-panes`),
      });
    }
  });

  test('a failed or empty pane-pid query on the matched server is unknown', () => {
    for (const pid of [{ status: 1, stdout: '101\n' }, { stdout: '' }]) {
      const world = makeStopWorld({
        [SERVER]: { start: { stdout: STARTED_HERE }, pid },
      });
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
        found: 'unknown',
        reason: expect.stringContaining(`${SERVER}: pane pid`),
      });
      expect(killCalls(world.calls)).toEqual([]);
    }
  });

  test('a pane pid of 1 or below, or not a pid, is never signalled', () => {
    for (const bad of ['1', '0', '-1', '-101', '1.5', '4294967297', 'x', ' ']) {
      const world = makeStopWorld({ [SERVER]: matching(`101\n${bad}\n`) });
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
        found: 'unknown',
        reason: expect.stringContaining(`${SERVER}: pane pid`),
      });
      expect(killCalls(world.calls)).toEqual([]);
      expect(world.probed).toEqual([]);
      expect(world.signals).toEqual([]);
    }
  });

  test('a failing socket listed first does not hide a later match', () => {
    const exits = makeStopWorld(
      { [SERVER]: UNINSPECTABLE, [OTHER_SERVER]: matching('101\n') },
      { 101: { diesAt: 100 } },
    );
    expect(stopRunTmuxServer(RUN_DIR, exits.opts)).toEqual({
      found: 'unknown',
      reason: expect.stringContaining(`${SERVER}: list-panes`),
    });
    expect(killCalls(exits.calls)).toEqual([killCall(OTHER_SERVER)]);

    const survives = makeStopWorld({
      [SERVER]: UNINSPECTABLE,
      [OTHER_SERVER]: matching('101\n'),
    });
    expect(stopRunTmuxServer(RUN_DIR, survives.opts)).toEqual({
      found: true,
      stopped: false,
      alive: [101],
    });
  });

  test('every matching server is stopped and their panes pooled', () => {
    const world = makeStopWorld(
      { [SERVER]: matching('101\n'), [OTHER_SERVER]: matching('202\n') },
      { 101: { diesAt: 100 } },
    );
    expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
      found: true,
      stopped: false,
      alive: [202],
    });
    expect(killCalls(world.calls)).toEqual([
      killCall(SERVER),
      killCall(OTHER_SERVER),
    ]);
  });

  test('the pane queries force UTF-8 output', () => {
    // Without -u, a tmux client in a non-UTF-8 locale prints `_` for each
    // non-ASCII character of a start path, and the server is not matched.
    const world = makeStopWorld(
      { [SERVER]: matching('101\n') },
      { 101: { diesAt: 0 } },
    );
    stopRunTmuxServer(RUN_DIR, world.opts);
    const queries = world.calls.filter((c) => c.includes('list-panes'));
    expect(queries).toHaveLength(2);
    for (const query of queries) {
      expect(query.slice(0, query.indexOf('list-panes'))).toContain('-u');
    }
  });

  test('a failed kill-server is decided by the wait and SIGKILL', () => {
    const world = makeStopWorld(
      { [SERVER]: { ...matching('101\n'), kill: { status: 1 } } },
      { 101: { needsKill: true } },
    );
    expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
      found: true,
      stopped: true,
    });
  });

  test('a SIGKILL that throws leaves the group to the second wait', () => {
    // macOS answers EPERM for a group that holds only zombies.
    const world = makeStopWorld({ [SERVER]: matching('101\n') });
    expect(
      stopRunTmuxServer(RUN_DIR, {
        ...world.opts,
        signalGroup: () => {
          throw Object.assign(new Error('kill EPERM'), { code: 'EPERM' });
        },
      }),
    ).toEqual({ found: true, stopped: false, alive: [101] });
  });
});
