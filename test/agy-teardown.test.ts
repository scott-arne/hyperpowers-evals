import { describe, expect, test } from 'bun:test';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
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
  CommandOptions,
  CommandResult,
  CommandRunner,
} from '../src/agents/command-runner.ts';
import { envSnapshot } from '../src/env.ts';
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
const TEARDOWN_MODULE = join(import.meta.dir, '../src/agents/agy-teardown.ts');

interface FakeServer {
  readonly start?: Partial<CommandResult>;
  readonly panes?: Partial<CommandResult>;
  readonly kill?: Partial<CommandResult>;
}

// A process group. It is gone when its last member is: at `diesAt` on the fake
// clock, or, with `needsKill`, only once SIGKILL reached the group.
interface FakeGroup {
  readonly diesAt?: number;
  readonly needsKill?: boolean;
}

// `snapshots` answers the `ps` calls in order; the last one repeats.
function makeStopWorld(
  servers: Record<string, FakeServer>,
  groups: Record<number, FakeGroup> = {},
  ...snapshots: Partial<CommandResult>[]
) {
  let clock = 0;
  let taken = 0;
  const calls: string[][] = [];
  const options: (CommandOptions | undefined)[] = [];
  const probed: number[] = [];
  const signals: { pid: number; signal: string; at: number }[] = [];
  const runner: CommandRunner = {
    run(
      command: string,
      args: readonly string[],
      opts?: CommandOptions,
    ): CommandResult {
      calls.push([command, ...args]);
      options.push(opts);
      const server = servers[args[1] ?? ''] ?? {};
      let canned = server.kill;
      if (command === 'ps') {
        canned = snapshots[Math.min(taken++, snapshots.length - 1)] ?? {
          stdout: PANES_ONLY,
        };
      } else if (args.includes('list-panes')) {
        canned = args.includes('#{pane_start_path}')
          ? server.start
          : server.panes;
      }
      return { status: 0, stdout: '', stderr: '', ...canned };
    },
  };
  return {
    calls,
    options,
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

// A matching server with one pane per pid, on the tty `/dev/ttys<pid>`.
function matching(...pids: (number | string)[]): FakeServer {
  const panes = pids.map((pid) => `${pid} /dev/ttys${pid}\n`).join('');
  return { start: { stdout: STARTED_HERE }, panes: { stdout: panes } };
}

// Two start times as `ps` prints them; it pads a one-digit day with a space.
const STARTED = 'Wed Dec  2 09:00:00 2026';
const STARTED_LATER = 'Wed Dec  2 09:00:01 2026';

// Output of `ps -axo pid=,ppid=,pgid=,tty=,lstart=`: *rows* holds lines without
// the last column.
function ps(rows: string, started = STARTED): string {
  return rows.replaceAll('\n', ` ${started}    \n`);
}

// Only the pane processes of the fake servers, plus two processes that belong to
// no pane.
const PANES_ONLY = ps(
  [
    '    1     0     1 ??      ',
    '   90     1    90 ttys090 ',
    '  101     1   101 ttys101 ',
    '  102     1   102 ttys102 ',
    '  202     1   202 ttys202 ',
    '',
  ].join('\n'),
);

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
      { [SERVER]: matching(101, 102) },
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
      { [SERVER]: matching(101) },
      { 101: { needsKill: true } },
    );
    expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
      found: true,
      stopped: true,
    });
    expect(world.signals).toEqual([{ pid: 101, signal: 'SIGKILL', at: 3000 }]);
  });

  // Gauntlet types the agent into a pane's interactive bash, whose job control
  // puts it in a group of its own.
  for (const [label, rows] of [
    ['a job of the pane shell', ['  301   101   301 ttys101']],
    // The agent has left the tty, and the job between it and the pane has not.
    [
      'a deeper descendant in its own session',
      ['  301   250   301 ??', '  250   101   101 ttys101'],
    ],
    // Its parent exited, so launchd adopted it: only the tty ties it here.
    ['a process known only by its tty', ['  301     1   301 ttys101']],
  ] as const) {
    test(`${label} is waited on and gets SIGKILL`, () => {
      const snapshots = [
        { stdout: `${PANES_ONLY}${ps(`${rows.join('\n')}\n`)}` },
        { stdout: ps('  301     1   301 ??\n') },
      ];
      const killable = makeStopWorld(
        { [SERVER]: matching(101) },
        { 101: { diesAt: 0 }, 301: { needsKill: true } },
        ...snapshots,
      );
      expect(stopRunTmuxServer(RUN_DIR, killable.opts)).toEqual({
        found: true,
        stopped: true,
      });
      expect(killable.signals).toEqual([
        { pid: 301, signal: 'SIGKILL', at: 3000 },
      ]);
      // Only the pane's own processes are ever touched.
      expect(new Set(killable.probed)).toEqual(new Set([101, 301]));

      const immortal = makeStopWorld(
        { [SERVER]: matching(101) },
        { 101: { diesAt: 0 } },
        ...snapshots,
      );
      expect(stopRunTmuxServer(RUN_DIR, immortal.opts)).toEqual({
        found: true,
        stopped: false,
        alive: [301],
      });
    });
  }

  test('one snapshot is taken, before any kill-server', () => {
    const world = makeStopWorld(
      { [SERVER]: matching(101), [OTHER_SERVER]: matching(202) },
      { 101: { diesAt: 0 }, 202: { diesAt: 0 } },
    );
    stopRunTmuxServer(RUN_DIR, world.opts);
    const steps = world.calls
      .filter((c) => c[0] === 'ps' || c.includes('kill-server'))
      .map((c) => c.join(' '));
    expect(steps).toEqual([
      'ps -axo pid=,ppid=,pgid=,tty=,lstart=',
      killCall(SERVER).join(' '),
      killCall(OTHER_SERVER).join(' '),
    ]);
  });

  // Processes as `ps` shows them once the pane shell of `matching(101)` is gone
  // and its job, group 301, is not.
  const JOB = ps('  301   101   301 ttys101\n');
  const ORPHANED_JOB = ps('  301     1   301 ??\n');
  const NO_PANES = ps('    1     0     1 ??\n   90     1    90 ttys090\n');

  for (const [label, late] of [
    [
      'a child of a survivor',
      `${ORPHANED_JOB}${ps('  401   301   401 ??\n', STARTED_LATER)}`,
    ],
    [
      'a deeper descendant of a survivor',
      `${ORPHANED_JOB}${ps('  401   350   401 ??\n  350   301   301 ??\n', STARTED_LATER)}`,
    ],
    // 302 joined the group after the first snapshot.
    [
      'a child of a new member of a surviving group',
      `${ORPHANED_JOB}${ps('  302     1   301 ??\n  401   302   401 ??\n', STARTED_LATER)}`,
    ],
    // The server did not die, so the survivor still holds the pane's tty.
    [
      'a process on a pane tty that a survivor holds',
      `${JOB}${ps('  401     1   401 ttys101\n', STARTED_LATER)}`,
    ],
  ] as const) {
    test(`${label}, started after the first snapshot, gets SIGKILL`, () => {
      const snapshots = [
        { stdout: `${PANES_ONLY}${JOB}` },
        { stdout: `${NO_PANES}${late}` },
      ];
      const killable = makeStopWorld(
        { [SERVER]: matching(101) },
        {
          101: { diesAt: 0 },
          301: { needsKill: true },
          401: { needsKill: true },
        },
        ...snapshots,
      );
      expect(stopRunTmuxServer(RUN_DIR, killable.opts)).toEqual({
        found: true,
        stopped: true,
      });
      expect(killable.signals).toEqual([
        { pid: 301, signal: 'SIGKILL', at: 3000 },
        { pid: 401, signal: 'SIGKILL', at: 3000 },
      ]);

      const immortal = makeStopWorld(
        { [SERVER]: matching(101) },
        { 101: { diesAt: 0 }, 301: { needsKill: true } },
        ...snapshots,
      );
      expect(stopRunTmuxServer(RUN_DIR, immortal.opts)).toEqual({
        found: true,
        stopped: false,
        alive: [401],
      });
    });
  }

  for (const [label, stranger] of [
    // The job 302 exited, and its pid went to a process with a child.
    ['pid', '  302     1   777 ttys500\n  778   302   778 ttys500\n'],
    // macOS gives a new terminal the tty of a pane that is gone.
    ['tty', '  777     1   777 ttys101\n  778   777   778 ttys101\n'],
  ] as const) {
    test(`an unrelated process on a reused ${label} is never touched`, () => {
      const world = makeStopWorld(
        { [SERVER]: matching(101) },
        { 101: { diesAt: 0 }, 301: { needsKill: true }, 302: { diesAt: 0 } },
        { stdout: `${PANES_ONLY}${JOB}${ps('  302   101   302 ttys101\n')}` },
        {
          stdout: `${NO_PANES}${ORPHANED_JOB}${ps(stranger, STARTED_LATER)}`,
        },
      );
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
        found: true,
        stopped: true,
      });
      expect(world.signals.map((s) => s.pid)).toEqual([301]);
      expect(new Set(world.probed)).toEqual(new Set([101, 301, 302]));
    });
  }

  // Group 301 emptied between two probes and its id was reused, or its listed
  // processes left it to a newer one: the snapshot cannot tell which.
  // Pid 102 was listed, but in another group. The start times are all the same,
  // so pid and group decide here.
  test('a group without a process the first snapshot listed is never signalled', () => {
    const snapshots = [
      { stdout: `${PANES_ONLY}${JOB}${ps('  302   101   302 ttys101\n')}` },
      {
        stdout: `${NO_PANES}${ps('  777     1   301 ttys500\n  102   777   301 ttys500\n  778   777   778 ttys500\n  302     1   302 ??\n')}`,
      },
    ];
    const stays = makeStopWorld(
      { [SERVER]: matching(101) },
      { 101: { diesAt: 0 }, 302: { needsKill: true }, 778: { diesAt: 0 } },
      ...snapshots,
    );
    expect(stopRunTmuxServer(RUN_DIR, stays.opts)).toEqual({
      found: true,
      stopped: false,
      alive: [301],
    });
    expect(stays.signals.map((s) => s.pid)).toEqual([302]);

    // What such a group started is waited on too, since it may be the run's.
    const leaves = makeStopWorld(
      { [SERVER]: matching(101) },
      { 101: { diesAt: 0 }, 301: { diesAt: 3500 }, 302: { needsKill: true } },
      ...snapshots,
    );
    expect(stopRunTmuxServer(RUN_DIR, leaves.opts)).toEqual({
      found: true,
      stopped: false,
      alive: [778],
    });
    expect(leaves.signals.map((s) => s.pid)).toEqual([302]);
  });

  // Group 301 emptied between two probes, and a new process got its leader's pid
  // and made a group of its own: the same pid and group as the job.
  test('a stranger with a listed pid and group but another start time is never signalled', () => {
    const world = makeStopWorld(
      { [SERVER]: matching(101) },
      { 101: { diesAt: 0 } },
      { stdout: `${PANES_ONLY}${JOB}` },
      {
        stdout: `${NO_PANES}${ps('  301   500   301 ttys500\n', STARTED_LATER)}`,
      },
    );
    expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
      found: true,
      stopped: false,
      alive: [301],
    });
    expect(world.signals).toEqual([]);
  });

  test('a failed second snapshot is unknown and signals nothing', () => {
    for (const second of [
      { status: 1, stdout: `${NO_PANES}${ORPHANED_JOB}` },
      // A `ps` that timed out.
      { status: null, stdout: `${NO_PANES}${ORPHANED_JOB}` },
      { stdout: '' },
      { stdout: `${NO_PANES}${ORPHANED_JOB}ps: something else\n` },
      // No start time.
      { stdout: `${NO_PANES}  301     1   301 ??\n` },
      // A group that must never be signalled.
      { stdout: `${NO_PANES}${ORPHANED_JOB}${ps('  401   301     1 ??\n')}` },
      { stdout: `${NO_PANES}${ORPHANED_JOB}${ps('  401   301     0 ??\n')}` },
    ]) {
      const world = makeStopWorld(
        { [SERVER]: matching(101) },
        { 101: { diesAt: 0 } },
        { stdout: `${PANES_ONLY}${JOB}` },
        second,
      );
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
        found: 'unknown',
        reason: expect.stringContaining('second process snapshot'),
      });
      expect(world.signals).toEqual([]);
    }
  });

  test('a snapshot that cannot be trusted is unknown and kills nothing', () => {
    for (const snapshot of [
      { status: 1, stdout: PANES_ONLY },
      { status: null, stdout: '' },
      { stdout: '' },
      // Unreadable lines, although every pane is listed.
      { stdout: `${PANES_ONLY}  301   101   301\n` },
      { stdout: `${PANES_ONLY}${ps('  301   101    -1 ttys101\n')}` },
      // No start time.
      { stdout: `${PANES_ONLY}  301   101   301 ttys101\n` },
      { stdout: `${PANES_ONLY}  301   101   301 ttys101     \n` },
      { stdout: `${PANES_ONLY}ps: something else\n` },
      // The pane pid is missing.
      { stdout: ps('   90     1    90 ttys090\n') },
      // A group that must never be signalled.
      { stdout: `${PANES_ONLY}${ps('  301   101     0 ttys101\n')}` },
      { stdout: `${PANES_ONLY}${ps('  301   101     1 ttys101\n')}` },
    ]) {
      const world = makeStopWorld({ [SERVER]: matching(101) }, {}, snapshot);
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
        found: 'unknown',
        reason: expect.stringContaining(`${SERVER}: process snapshot`),
      });
      expect(killCalls(world.calls)).toEqual([]);
      expect(world.probed).toEqual([]);
      expect(world.signals).toEqual([]);
    }
  });

  test('a pane missing from the snapshot spares only its own server', () => {
    const world = makeStopWorld(
      { [SERVER]: matching(999), [OTHER_SERVER]: matching(202) },
      { 202: { diesAt: 0 } },
    );
    expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
      found: 'unknown',
      reason: expect.stringContaining(`${SERVER}: process snapshot`),
    });
    expect(killCalls(world.calls)).toEqual([killCall(OTHER_SERVER)]);
  });

  test.skipIf(Bun.which('tmux') === null)(
    'an agent typed into a real pane that ignores SIGHUP is gone afterwards',
    async () => {
      // Short, because a Unix socket path is limited to about 104 bytes.
      const base = mkdtempSync(join(realpathSync(tmpdir()), 't8-'));
      const name = 'gauntlet-1-real';
      // Every tmux client here, the function's included, gets this environment.
      const env = { ...envSnapshot(), TMUX_TMPDIR: base };
      const tmux = (...args: string[]): string => {
        const r = spawnSync('tmux', ['-L', name, ...args], {
          env,
          encoding: 'utf8',
        });
        expect(r.stderr).toBe('');
        return r.stdout;
      };
      let agent = 0;
      try {
        const scratch = join(base, 'gauntlet-agent', 'results', 'x', 'scratch');
        mkdirSync(scratch, { recursive: true });
        const pidFile = join(base, 'pid');
        const script = join(base, 'agent.sh');
        // The ignored signal survives exec, and the sleep bounds a leak.
        writeFileSync(
          script,
          "trap '' HUP\necho $$ > pid.tmp && mv pid.tmp pid\nexec sleep 60\n",
        );

        // The arguments of Gauntlet's TUIAdapter.start and typeAndSubmit.
        const shell = ['bash', '--norc', '--noprofile', '-i'];
        const size = ['-x', '120', '-y', '40'];
        tmux('new-session', '-d', '-s', name, ...size, '-c', scratch, ...shell);
        tmux('send-keys', '-t', name, '-l', `cd ${base} && sh agent.sh`);
        tmux('send-keys', '-t', name, 'Enter');
        const deadline = Date.now() + 30_000;
        while (!existsSync(pidFile) && Date.now() < deadline) {
          await Bun.sleep(20);
        }
        agent = Number(readFileSync(pidFile, 'utf8'));
        expect(agent).toBeGreaterThan(1);
        const pane = Number(tmux('list-panes', '-a', '-F', '#{pane_pid}'));
        // The agent leads a group of its own, or this test proves nothing.
        expect(agent).not.toBe(pane);
        expect(groupAlive(agent)).toBe(true);

        // A child process, so the function's defaults see the private
        // TMUX_TMPDIR and the shared socket directory is out of reach.
        const call = `
          import { stopRunTmuxServer } from ${JSON.stringify(TEARDOWN_MODULE)};
          const listSockets = () => ({ ok: true, names: [${JSON.stringify(name)}] });
          console.log(JSON.stringify(stopRunTmuxServer(${JSON.stringify(base)}, { listSockets })));
        `;
        const r = spawnSync(process.execPath, ['-e', call], {
          env,
          encoding: 'utf8',
        });
        expect(r.stderr).toBe('');
        expect(groupAlive(agent)).toBe(false);
        expect(JSON.parse(r.stdout)).toEqual({ found: true, stopped: true });
      } finally {
        spawnSync('tmux', ['-L', name, 'kill-server'], { env });
        if (agent > 1 && groupAlive(agent)) {
          process.kill(-agent, 'SIGKILL');
        }
        rmSync(base, { recursive: true, force: true });
      }
    },
    90_000,
  );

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
    const world = makeStopWorld({ [SERVER]: matching(101) });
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
      { [SERVER]: matching(101) },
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
              panes: { stdout: '101 /dev/ttys101\n' },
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

  test('a pane started through a symlink on disk matches', () => {
    const base = mkdtempSync(join(realpathSync(tmpdir()), 'agy-stop-'));
    try {
      const real = join(base, 'real-run');
      const scratch = join('gauntlet-agent', 'results', 'x', 'scratch');
      mkdirSync(join(real, scratch), { recursive: true });
      const link = join(base, 'link-run');
      symlinkSync(real, link);
      const world = makeStopWorld(
        {
          [SERVER]: {
            ...matching(101),
            start: { stdout: `${join(link, scratch)}\n` },
          },
        },
        { 101: { diesAt: 0 } },
      );
      expect(stopRunTmuxServer(real, world.opts)).toEqual({
        found: true,
        stopped: true,
      });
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

  test('a TMUX_TMPDIR that tmux would ignore is not proof of absence', () => {
    // tmux falls back to /tmp for an empty value and for a missing directory.
    // Child processes, so each has its own environment.
    const base = mkdtempSync(join(tmpdir(), 'agy-stop-'));
    const evaluate = (expression: string, value: string): unknown => {
      const call = `
        import { listGauntletSocketsStrict, strictSocketDir } from ${JSON.stringify(TEARDOWN_MODULE)};
        console.log(JSON.stringify(${expression}));
      `;
      const r = spawnSync(process.execPath, ['-e', call], {
        env: { ...envSnapshot(), TMUX_TMPDIR: value },
        encoding: 'utf8',
      });
      expect(r.stderr).toBe('');
      return JSON.parse(r.stdout);
    };
    try {
      const own = `tmux-${process.getuid?.()}`;
      // The path only: listing it would read the shared socket directory.
      expect(evaluate('strictSocketDir()', '')).toBe(`/tmp/${own}`);
      expect(evaluate('strictSocketDir()', base)).toBe(join(base, own));
      const missing = join(base, 'missing');
      expect(evaluate('listGauntletSocketsStrict()', missing)).toEqual({
        ok: false,
        reason: expect.stringContaining(missing),
      });
      expect(evaluate('listGauntletSocketsStrict()', base)).toEqual({
        ok: true,
        names: [],
      });
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  }, 60_000);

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
      // A missing tmux, or one killed at the timeout: no status at all.
      { status: null, stderr: '' },
    ]) {
      const world = makeStopWorld({ [SERVER]: { start } });
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
        found: 'unknown',
        reason: expect.stringContaining(`${SERVER}: list-panes`),
      });
    }
  });

  // A runner that answers the start-path queries from *answers* in order, the
  // last one repeating, and everything else from *world*.
  function answeringStarts(
    world: ReturnType<typeof makeStopWorld>,
    ...answers: CommandResult[]
  ) {
    let asked = 0;
    const runner: CommandRunner = {
      run(command, args, opts): CommandResult {
        const result = world.opts.runner.run(command, args, opts);
        if (!args.includes('#{pane_start_path}')) {
          return result;
        }
        return answers[Math.min(asked++, answers.length - 1)] ?? result;
      },
    };
    return { opts: { ...world.opts, runner }, asked: () => asked };
  }

  // tmux's answer when the server dies while it is being asked.
  const EXITED = {
    status: 1,
    stdout: '',
    stderr: 'server exited unexpectedly\n',
  };

  test('a server that dies while it is asked is asked once more', () => {
    const gone = answeringStarts(makeStopWorld({ [SERVER]: {} }), EXITED, {
      status: 1,
      stdout: '',
      stderr: `no server running on /tmp/tmux-501/${SERVER}\n`,
    });
    expect(stopRunTmuxServer(RUN_DIR, gone.opts)).toEqual({ found: false });
    expect(gone.asked()).toBe(2);

    const unrecognised = answeringStarts(
      makeStopWorld({ [SERVER]: {} }),
      EXITED,
    );
    expect(stopRunTmuxServer(RUN_DIR, unrecognised.opts)).toEqual({
      found: 'unknown',
      reason: expect.stringContaining('server exited unexpectedly'),
    });
    expect(unrecognised.asked()).toBe(2);
  });

  test('a start-path query without a status is not asked again', () => {
    const hung = answeringStarts(makeStopWorld({ [SERVER]: {} }), {
      status: null,
      stdout: '',
      stderr: '',
    });
    expect(stopRunTmuxServer(RUN_DIR, hung.opts).found).toBe('unknown');
    expect(hung.asked()).toBe(1);
  });

  test('a tmux or ps call without a status is named in the reason', () => {
    const silent = { status: null };
    for (const [servers, snapshot] of [
      [{ [SERVER]: { start: silent } }, {}],
      [{ [SERVER]: { start: { stdout: STARTED_HERE }, panes: silent } }, {}],
      [{ [SERVER]: matching(101) }, silent],
    ] as const) {
      const world = makeStopWorld(servers, {}, snapshot);
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
        found: 'unknown',
        reason: expect.stringContaining(
          'no answer within 5000 ms, killed by a signal or not started',
        ),
      });
    }
  });

  test('a failed or unusable pane query on the matched server is unknown', () => {
    for (const panes of [
      { status: 1, stdout: '101 /dev/ttys101\n' },
      { status: null, stdout: '101 /dev/ttys101\n' },
      { stdout: '' },
      // No tty, or ps's placeholder for none, which most daemons share.
      { stdout: '101 \n' },
      { stdout: '101 /dev/\n' },
      { stdout: '101 ??\n' },
    ]) {
      const world = makeStopWorld({
        [SERVER]: { start: { stdout: STARTED_HERE }, panes },
      });
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
        found: 'unknown',
        reason: expect.stringContaining(`${SERVER}: pane query`),
      });
      expect(killCalls(world.calls)).toEqual([]);
    }
  });

  test('a pane pid of 1 or below, or not a pid, is never signalled', () => {
    for (const bad of ['1', '0', '-1', '-101', '1.5', '4294967297', 'x', ' ']) {
      const world = makeStopWorld({ [SERVER]: matching(101, bad) });
      expect(stopRunTmuxServer(RUN_DIR, world.opts)).toEqual({
        found: 'unknown',
        reason: expect.stringContaining(`${SERVER}: pane query`),
      });
      expect(killCalls(world.calls)).toEqual([]);
      expect(world.probed).toEqual([]);
      expect(world.signals).toEqual([]);
    }
  });

  test('a failing socket listed first does not hide a later match', () => {
    const exits = makeStopWorld(
      { [SERVER]: UNINSPECTABLE, [OTHER_SERVER]: matching(101) },
      { 101: { diesAt: 100 } },
    );
    expect(stopRunTmuxServer(RUN_DIR, exits.opts)).toEqual({
      found: 'unknown',
      reason: expect.stringContaining(`${SERVER}: list-panes`),
    });
    expect(killCalls(exits.calls)).toEqual([killCall(OTHER_SERVER)]);

    const survives = makeStopWorld({
      [SERVER]: UNINSPECTABLE,
      [OTHER_SERVER]: matching(101),
    });
    expect(stopRunTmuxServer(RUN_DIR, survives.opts)).toEqual({
      found: true,
      stopped: false,
      alive: [101],
    });
  });

  test('every matching server is stopped and their panes pooled', () => {
    const world = makeStopWorld(
      { [SERVER]: matching(101), [OTHER_SERVER]: matching(202) },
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
      { [SERVER]: matching(101) },
      { 101: { diesAt: 0 } },
    );
    stopRunTmuxServer(RUN_DIR, world.opts);
    const queries = world.calls.filter((c) => c.includes('list-panes'));
    expect(queries).toHaveLength(2);
    for (const query of queries) {
      expect(query.slice(0, query.indexOf('list-panes'))).toContain('-u');
    }
  });

  test('a failed or timed-out kill-server is decided by the wait and SIGKILL', () => {
    for (const status of [1, null]) {
      const killable = makeStopWorld(
        { [SERVER]: { ...matching(101), kill: { status } } },
        { 101: { needsKill: true } },
      );
      expect(stopRunTmuxServer(RUN_DIR, killable.opts)).toEqual({
        found: true,
        stopped: true,
      });
      const immortal = makeStopWorld({
        [SERVER]: { ...matching(101), kill: { status } },
      });
      expect(stopRunTmuxServer(RUN_DIR, immortal.opts)).toEqual({
        found: true,
        stopped: false,
        alive: [101],
      });
    }
  });

  test('every tmux and ps call carries the timeout and gets its own process group', () => {
    const world = makeStopWorld({ [SERVER]: matching(101) });
    stopRunTmuxServer(RUN_DIR, world.opts);
    expect(
      world.calls.map((c) => c.find((a) => /^(ps|list|kill)/.test(a))),
    ).toEqual(['list-panes', 'list-panes', 'ps', 'kill-server', 'ps']);
    expect(world.options).toEqual(
      world.calls.map(() => ({ timeoutMs: 5000, detached: true })),
    );
  });

  test('a SIGKILL that throws leaves the group to the second wait', () => {
    // macOS answers EPERM for a group that holds only zombies.
    const world = makeStopWorld({ [SERVER]: matching(101) });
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
