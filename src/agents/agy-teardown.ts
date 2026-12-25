import { existsSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { userInfo } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { getEnv } from '../env.ts';
import { type CommandRunner, defaultCommandRunner } from './command-runner.ts';

// Kill gauntlet's private named-socket tmux server for a given run.
//
// Gauntlet drives agy inside a per-session tmux server addressed by a randomly
// chosen named socket (`gauntlet-<epoch>-<rand>`). The name is chosen at runtime
// inside gauntlet — quorum cannot pre-compute it. Killing the launcher's process
// group does NOT reap agy because tmux reparents panes to PID 1; only
// `tmux -L <name> kill-server` does (gauntlet's own teardown path).
//
// Discovery strategy: glob the tmux socket dir for `gauntlet-*` sockets, then
// query each server for its pane cwd. The server whose pane path resolves to
// exactly the run's scratch directory is THIS run's server. Equality on resolved
// paths (not substring) guards against false-matching a sibling directory such
// as `scratch-extra`.
//
// The tmux subprocess calls route through the injectable CommandRunner seam so
// tests inject a fake instead of shelling out to real tmux.

export interface KillRunTmuxServerOptions {
  /** Injectable tmux runner. Defaults to the shared SpawnCommandRunner. */
  readonly runner?: CommandRunner;
  /** Injectable gauntlet-socket lister. Defaults to globbing the socket dir. */
  readonly listSockets?: () => string[];
}

// Resolve symlinks but never throw on a missing path (fs.realpathSync throws
// ENOENT; fall back to a non-resolving resolve()). Both the scratch dir and the
// tmux-reported pane path must be
// resolved this way: on macOS /tmp -> /private/tmp, so a purely lexical resolve()
// would false-negative when one side reports the realpath and the other the
// symlinked path, silently skipping the kill.
function realpathSafe(value: string): string {
  try {
    return realpathSync(value);
  } catch {
    return resolve(value);
  }
}

/** The tmux socket directory: $TMUX_TMPDIR (or /tmp) / tmux-<uid>. */
export function socketDir(): string {
  const base = getEnv('TMUX_TMPDIR') ?? '/tmp';
  return join(base, `tmux-${userInfo().uid}`);
}

/** Sorted names of `gauntlet-*` sockets in the socket dir, or [] if absent. */
export function listGauntletSockets(): string[] {
  const dir = socketDir();
  try {
    if (!statSync(dir).isDirectory()) {
      return [];
    }
  } catch {
    return [];
  }
  return readdirSync(dir)
    .filter((name) => name.startsWith('gauntlet-'))
    .sort();
}

// Pane start paths for a named tmux server, one per line. A non-zero exit (e.g.
// the server died between the glob and this query) yields no stdout, so this
// returns "" and the caller simply skips it.
function panePath(name: string, runner: CommandRunner): string {
  const r = runner.run('tmux', [
    '-L',
    name,
    'list-panes',
    '-a',
    '-F',
    '#{pane_start_path}',
  ]);
  return r.stdout.trim();
}

/**
 * Kill the gauntlet tmux server whose pane started in *scratchDir*.
 *
 * Returns true if a matching server was found and a `kill-server` was dispatched
 * (best-effort — not a guarantee the kill itself succeeded); false if no
 * gauntlet server's pane matched the run's scratch directory.
 */
export function killRunTmuxServer(
  scratchDir: string,
  opts: KillRunTmuxServerOptions = {},
): boolean {
  const runner = opts.runner ?? defaultCommandRunner;
  const listSockets = opts.listSockets ?? listGauntletSockets;

  const target = realpathSafe(scratchDir);
  for (const name of listSockets()) {
    for (const line of panePath(name, runner).split('\n')) {
      const trimmed = line.trim();
      if (trimmed === '') {
        continue;
      }
      if (realpathSafe(trimmed) === target) {
        runner.run('tmux', ['-L', name, 'kill-server']);
        return true;
      }
    }
  }
  return false;
}

export type SocketListing =
  | { ok: true; names: string[] }
  | { ok: false; reason: string };

/**
 * The directory tmux itself uses when TMUX_TMPDIR is empty: it counts as unset.
 * `socketDir` returns a relative path for that value.
 */
export function strictSocketDir(): string {
  const dir = socketDir();
  return getEnv('TMUX_TMPDIR') === '' ? join('/tmp', dir) : dir;
}

/**
 * `listGauntletSockets` for a caller that must know whether it really looked:
 * only a directory absent from an existing parent is an empty listing. With a
 * TMUX_TMPDIR that does not exist, tmux puts its sockets in /tmp instead.
 */
export function listGauntletSocketsStrict(
  dir: string = strictSocketDir(),
): SocketListing {
  let step = 'stat';
  try {
    if (!statSync(dir).isDirectory()) {
      return { ok: false, reason: `socket dir ${dir} is not a directory` };
    }
    step = 'read';
    const names = readdirSync(dir)
      .filter((name) => name.startsWith('gauntlet-'))
      .sort();
    return { ok: true, names };
  } catch (error) {
    const { code } = error as NodeJS.ErrnoException;
    if (code === 'ENOENT') {
      const parent = dirname(dir);
      return existsSync(parent)
        ? { ok: true, names: [] }
        : { ok: false, reason: `socket dir ${dir}: ${parent} does not exist` };
    }
    return { ok: false, reason: `socket dir ${dir}: ${step} failed: ${code}` };
  }
}

export type AgentStop =
  | { found: false }
  | { found: true; stopped: true }
  | { found: true; stopped: false; alive: number[] }
  | { found: 'unknown'; reason: string };

export interface StopRunTmuxServerOptions {
  readonly runner?: CommandRunner;
  readonly listSockets?: () => SocketListing;
  /** Whether the process group with the id *pid* has a member. */
  readonly alive?: (pid: number) => boolean;
  readonly signalGroup?: (pid: number, signal: 'SIGKILL') => void;
  readonly now?: () => number;
  readonly sleep?: (ms: number) => void;
}

const POLL_MS = 50;
const EXIT_WAIT_MS = 3000;
const KILL_WAIT_MS = 1000;
// For every tmux and ps call: a server that hangs must not block the signal
// handler. A call that runs into it has a null status, so it counts as failed.
// So does one that a signal kills, and a repeated Ctrl-C signals quorum's whole
// process group; `detached` keeps these calls out of it.
const COMMAND_OPTIONS = { timeoutMs: 5000, detached: true };

/**
 * Whether the process group *pgid* has a member. Probing the group and not its
 * leader catches a member that outlives the leader.
 */
export function groupAlive(pgid: number): boolean {
  try {
    process.kill(-pgid, 0);
    return true;
  } catch (error) {
    const { code } = error as NodeJS.ErrnoException;
    if (code === 'EPERM') {
      return true;
    }
    if (code === 'ESRCH') {
      return false;
    }
    throw error;
  }
}

function killGroup(pgid: number, signal: 'SIGKILL'): void {
  try {
    process.kill(-pgid, signal);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ESRCH') {
      throw error;
    }
  }
}

// Synchronous, so the wait works inside a signal handler.
function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

// Also the check for a group id. Signalling a group of 1 or below would reach
// every process of the user (-1) or the caller's own group (0), and a value past
// int32 could wrap into either.
function parsePid(text: string): number | undefined {
  const pid = /^\d+$/.test(text) ? Number(text) : 0;
  return pid > 1 && pid <= 0x7fffffff ? pid : undefined;
}

// tmux's answers that prove no server is behind a socket. A connect error counts
// only for a missing socket or a refused connection: a live server whose socket
// was made unreadable answers `(Permission denied)`.
export const NO_SERVER =
  /no server running|error connecting to .* \((No such file or directory|Connection refused)\)$/;

interface CallFailure {
  readonly status: number | null;
  readonly stderr: string;
}

type PaneQuery = { ok: true; lines: string[] } | ({ ok: false } & CallFailure);

// A call without a status usually leaves no output to quote.
function failureCause({ status, stderr }: CallFailure): string {
  return status === null
    ? `no answer within ${COMMAND_OPTIONS.timeoutMs} ms, killed by a signal or not started`
    : stderr.trim();
}

function queryPanes(
  name: string,
  format: string,
  runner: CommandRunner,
): PaneQuery {
  // -u: in a non-UTF-8 locale tmux prints `_` for each non-ASCII character,
  // and a start path altered that way matches nothing.
  const args = ['-L', name, '-u', 'list-panes', '-a', '-F', format];
  const r = runner.run('tmux', args, COMMAND_OPTIONS);
  if (r.status !== 0) {
    return { ok: false, status: r.status, stderr: r.stderr };
  }
  return { ok: true, lines: r.stdout.split('\n').filter((l) => l !== '') };
}

interface Pane {
  readonly pid: number;
  /** As `ps` prints it, without `/dev/`. */
  readonly tty: string;
}

// The panes of a server, or undefined when a line does not name a usable pid and
// a tty. The tty must be a device path: `ps` prints `??` for every process
// without one, so a pane without a tty would otherwise match every daemon.
function parsePanes(lines: string[]): Pane[] | undefined {
  const panes: Pane[] = [];
  for (const line of lines) {
    const [, pidText = '', tty = ''] =
      /^(\d+) \/dev\/([^\s?]+)$/.exec(line) ?? [];
    const pid = parsePid(pidText);
    if (pid === undefined) {
      return undefined;
    }
    panes.push({ pid, tty });
  }
  return panes.length > 0 ? panes : undefined;
}

interface ProcessRow {
  readonly pid: number;
  readonly ppid: number;
  readonly pgid: string;
  readonly tty: string;
  /** As `ps` prints it: only compared, never parsed. */
  readonly started: string;
}

type Snapshot = { ok: true; rows: ProcessRow[] } | { ok: false; error: string };

function snapshotProcesses(runner: CommandRunner): Snapshot {
  const r = runner.run(
    'ps',
    ['-axo', 'pid=,ppid=,pgid=,tty=,lstart='],
    COMMAND_OPTIONS,
  );
  if (r.status !== 0) {
    return { ok: false, error: `ps failed: ${failureCause(r)}` };
  }
  const rows: ProcessRow[] = [];
  for (const line of r.stdout.split('\n').filter((l) => l !== '')) {
    const [, pid, ppid, pgid, tty, started] =
      /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\S+)\s+(\S.*?)\s*$/.exec(line) ?? [];
    if (pgid === undefined || tty === undefined || started === undefined) {
      return { ok: false, error: `unreadable line: ${line}` };
    }
    rows.push({ pid: Number(pid), ppid: Number(ppid), pgid, tty, started });
  }
  if (rows.length === 0) {
    return { ok: false, error: 'ps listed no process' };
  }
  return { ok: true, rows };
}

type Groups = { ok: true; groups: number[] } | { ok: false; error: string };

// The groups of the processes *roots*, of all their descendants and of
// everything on *ttys*.
function groupsOf(
  roots: number[],
  ttys: ReadonlySet<string>,
  rows: ProcessRow[],
): Groups {
  const tree = new Set(roots);
  // The iteration also visits the pids it adds, so it reaches every depth.
  for (const pid of tree) {
    for (const row of rows) {
      if (row.ppid === pid) {
        tree.add(row.pid);
      }
    }
  }
  const groups: number[] = [];
  for (const row of rows) {
    if (!tree.has(row.pid) && !ttys.has(row.tty)) {
      continue;
    }
    const group = parsePid(row.pgid);
    if (group === undefined) {
      return { ok: false, error: `pid ${row.pid} has group ${row.pgid}` };
    }
    groups.push(group);
  }
  return { ok: true, groups };
}

// The process groups that must be gone before the agent counts as stopped.
// Gauntlet types the agent into a pane's interactive bash, whose job control
// gives it a group of its own, so the pane's group alone would miss it.
function paneGroups(panes: Pane[], rows: ProcessRow[]): Groups {
  const pids = panes.map((pane) => pane.pid);
  for (const pid of pids) {
    if (!rows.some((row) => row.pid === pid)) {
      return { ok: false, error: `pane pid ${pid} is not listed` };
    }
  }
  return groupsOf(pids, new Set(panes.map((pane) => pane.tty)), rows);
}

type Survivors =
  | { ok: true; watched: number[]; proven: number[] }
  | { ok: false; error: string };

// What to wait on and what to kill once the servers are gone and the groups
// *left* are not. Both start from the members of those groups and not from pids
// of the first snapshot, which can be reused in between.
//
// A group id can be reused too, when the group empties between two probes. So
// `proven`, the groups to kill, starts only from groups with a process that the
// *first* snapshot already listed in them. The others are only waited on. The
// start time is part of that check because the leader of a new group has the pid
// that is the group's id, so a reused group id usually brings a listed pid along.
function survivorGroups(
  left: number[],
  paneTtys: ReadonlySet<string>,
  first: ProcessRow[],
  rows: ProcessRow[],
): Survivors {
  const identity = (row: ProcessRow): string =>
    `${row.pid} ${row.pgid} ${row.started}`;
  const listed = new Set(first.map(identity));
  const kept = new Set(
    rows.filter((row) => listed.has(identity(row))).map((row) => row.pgid),
  );
  const members = rows.filter((row) => left.includes(Number(row.pgid)));
  // A pane's tty counts only while a member still holds it, because macOS gives
  // the tty of a dead pane to the next terminal the user opens.
  const reach = (from: ProcessRow[]): Groups =>
    groupsOf(
      from.map((row) => row.pid),
      new Set(from.map((row) => row.tty).filter((tty) => paneTtys.has(tty))),
      rows,
    );
  const watched = reach(members);
  const proven = reach(members.filter((row) => kept.has(row.pgid)));
  if (!watched.ok) {
    return watched;
  }
  if (!proven.ok) {
    return proven;
  }
  return { ok: true, watched: watched.groups, proven: proven.groups };
}

/**
 * Stop every gauntlet tmux server with a pane started under *runDir*'s results
 * directory, and report whether the processes of its panes exited: the process
 * groups of each pane's process tree and of everything on its tty, as one `ps`
 * snapshot shows them before the first `kill-server`. When some outlive the
 * first wait, a second snapshot adds what they started since. SIGKILL then goes
 * to the groups it proves to be the run's: those with a process that the first
 * snapshot listed under the same pid, group and start time, and what the members
 * of those groups started. The other groups are only waited on. `alive` lists the
 * groups that are left after that. Not told apart: a process that got a listed
 * pid and group within the second in which the listed one started, because `ps`
 * prints start times in whole seconds.
 *
 * The match reads tmux's recorded start path and needs nothing on disk, because
 * the Coding-Agent can rename or remove what is in the run directory.
 *
 * `found: false` is proof that no such server exists. Anything that could not
 * be inspected is `found: 'unknown'`, unless a watched group is still alive. A
 * failed second snapshot always is, and nothing gets SIGKILL then.
 * A server whose socket was unlinked or renamed cannot be found this way and
 * reads as `found: false`.
 *
 * Not seen, and so covered by neither `stopped: true` nor `found: false`: a
 * process that left both the pane's process tree and its tty before a snapshot
 * (a daemon), and one started after the first snapshot in a group of its own,
 * unless the second snapshot finds it below a survivor. Codex runs its turns in
 * such a daemon by default, so every Codex config an eval run gets turns it off
 * (`daemon_auto_start = false`); one that is turned back on is not seen. Not seen
 * either: a process that outlives a server killed just before the sockets were
 * listed or while it is asked for its start paths, as when Gauntlet is
 * interrupted while it closes the server itself.
 */
export function stopRunTmuxServer(
  runDir: string,
  opts: StopRunTmuxServerOptions = {},
): AgentStop {
  const runner = opts.runner ?? defaultCommandRunner;
  const listSockets = opts.listSockets ?? listGauntletSocketsStrict;
  const alive = opts.alive ?? groupAlive;
  const signalGroup = opts.signalGroup ?? killGroup;
  const now = opts.now ?? Date.now;
  const sleep = opts.sleep ?? sleepSync;

  const listing = listSockets();
  if (!listing.ok) {
    return { found: 'unknown', reason: listing.reason };
  }

  const prefixes = [resolve(runDir), realpathSafe(runDir)].map(
    (base) => join(base, 'gauntlet-agent', 'results') + sep,
  );
  const startedInRun = (path: string): boolean =>
    [path, realpathSafe(path)].some((candidate) =>
      prefixes.some((prefix) => candidate.startsWith(prefix)),
    );

  const matched: { name: string; panes: Pane[] }[] = [];
  const failures: string[] = [];
  for (const name of listing.names) {
    let started = queryPanes(name, '#{pane_start_path}', runner);
    // A server killed while it is being asked, as by a sibling run's stop,
    // answers `server exited unexpectedly`: a second answer tells whether it is
    // gone. A call without a status is not repeated, because after a timeout
    // that would double the wait.
    if (
      !started.ok &&
      started.status !== null &&
      !NO_SERVER.test(started.stderr.trim())
    ) {
      started = queryPanes(name, '#{pane_start_path}', runner);
    }
    if (!started.ok) {
      // A stale socket left by a finished server.
      if (!NO_SERVER.test(started.stderr.trim())) {
        failures.push(
          `${name}: list-panes for start paths failed: ${failureCause(started)}`,
        );
      }
      continue;
    }
    if (!started.lines.some(startedInRun)) {
      continue;
    }
    const queried = queryPanes(name, '#{pane_pid} #{pane_tty}', runner);
    const panes = queried.ok ? parsePanes(queried.lines) : undefined;
    if (panes === undefined) {
      const cause = queried.ok ? '' : `: ${failureCause(queried)}`;
      failures.push(
        `${name}: pane query failed or printed no usable pid, tty${cause}`,
      );
      continue;
    }
    matched.push({ name, panes });
  }

  const servers: string[] = [];
  const paneTtys = new Set<string>();
  const groups = new Set<number>();
  let first: ProcessRow[] = [];
  if (matched.length > 0) {
    const snapshot = snapshotProcesses(runner);
    first = snapshot.ok ? snapshot.rows : [];
    for (const { name, panes } of matched) {
      const watched = snapshot.ok ? paneGroups(panes, snapshot.rows) : snapshot;
      if (!watched.ok) {
        failures.push(`${name}: process snapshot: ${watched.error}`);
        continue;
      }
      servers.push(name);
      for (const pane of panes) {
        paneTtys.add(pane.tty);
      }
      for (const group of watched.groups) {
        groups.add(group);
      }
    }
  }

  // The status is not read: the liveness wait and SIGKILL decide.
  for (const name of servers) {
    runner.run('tmux', ['-L', name, 'kill-server'], COMMAND_OPTIONS);
  }

  const waitForExit = (watched: number[], limit: number): number[] => {
    const deadline = now() + limit;
    let left = watched.filter(alive);
    while (left.length > 0 && now() < deadline) {
      sleep(POLL_MS);
      left = left.filter(alive);
    }
    return left;
  };

  let left = waitForExit([...groups], EXIT_WAIT_MS);
  if (left.length > 0) {
    const snapshot = snapshotProcesses(runner);
    const found = snapshot.ok
      ? survivorGroups(left, paneTtys, first, snapshot.rows)
      : snapshot;
    if (!found.ok) {
      failures.push(`second process snapshot: ${found.error}`);
      return { found: 'unknown', reason: failures.join('; ') };
    }
    for (const group of new Set(found.proven)) {
      try {
        signalGroup(group, 'SIGKILL');
      } catch {
        // The second wait reports a group that stayed alive.
      }
    }
    left = waitForExit([...new Set([...left, ...found.watched])], KILL_WAIT_MS);
  }

  if (left.length > 0) {
    return { found: true, stopped: false, alive: left };
  }
  if (failures.length > 0) {
    return { found: 'unknown', reason: failures.join('; ') };
  }
  return servers.length > 0 ? { found: true, stopped: true } : { found: false };
}
