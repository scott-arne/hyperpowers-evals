import { readdirSync, realpathSync, statSync } from 'node:fs';
import { userInfo } from 'node:os';
import { join, resolve, sep } from 'node:path';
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
 * `listGauntletSockets` for a caller that must know whether it really looked:
 * only an absent directory is an empty listing.
 */
export function listGauntletSocketsStrict(
  dir: string = socketDir(),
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
      return { ok: true, names: [] };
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
  /** Whether any member of the process group *pid* leads is alive. */
  readonly alive?: (pid: number) => boolean;
  readonly signalGroup?: (pid: number, signal: 'SIGKILL') => void;
  readonly now?: () => number;
  readonly sleep?: (ms: number) => void;
}

const POLL_MS = 50;
const EXIT_WAIT_MS = 3000;
const KILL_WAIT_MS = 1000;

/**
 * Whether the process group *pgid* has a member. A tmux pane process leads its
 * own group, and probing the group catches a member that outlives the leader.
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

// Signalling a group of 1 or below would reach every process of the user (-1) or
// the caller's own group (0), and a value past int32 could wrap into either.
function parsePid(line: string): number | undefined {
  const pid = /^\d+$/.test(line) ? Number(line) : 0;
  return pid > 1 && pid <= 0x7fffffff ? pid : undefined;
}

// tmux's answers that prove no server is behind a socket. A connect error counts
// only for a missing socket or a refused connection: a live server whose socket
// was made unreadable answers `(Permission denied)`.
const NO_SERVER =
  /no server running|error connecting to .* \((No such file or directory|Connection refused)\)$/;

type PaneQuery = { ok: true; lines: string[] } | { ok: false; stderr: string };

function queryPanes(
  name: string,
  format: string,
  runner: CommandRunner,
): PaneQuery {
  // -u: in a non-UTF-8 locale tmux prints `_` for each non-ASCII character,
  // and a start path altered that way matches nothing.
  const args = ['-L', name, '-u', 'list-panes', '-a', '-F', format];
  const r = runner.run('tmux', args);
  if (r.status !== 0) {
    return { ok: false, stderr: r.stderr };
  }
  return { ok: true, lines: r.stdout.split('\n').filter((l) => l !== '') };
}

/**
 * Stop every gauntlet tmux server with a pane started under *runDir*'s results
 * directory, and report whether every pane process group exited.
 *
 * The match reads tmux's recorded start path and needs nothing on disk, because
 * the Coding-Agent can rename or remove what is in the run directory.
 *
 * `found: false` is proof that no such server exists. Anything that could not
 * be inspected is `found: 'unknown'`, unless a matched pane is still alive.
 * A server whose socket was unlinked or renamed cannot be found this way and
 * reads as `found: false`.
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

  const servers: string[] = [];
  const pids = new Set<number>();
  const failures: string[] = [];
  for (const name of listing.names) {
    const started = queryPanes(name, '#{pane_start_path}', runner);
    if (!started.ok) {
      // A stale socket left by a finished server.
      if (!NO_SERVER.test(started.stderr.trim())) {
        failures.push(
          `${name}: list-panes for start paths failed: ${started.stderr.trim()}`,
        );
      }
      continue;
    }
    if (!started.lines.some(startedInRun)) {
      continue;
    }
    const panes = queryPanes(name, '#{pane_pid}', runner);
    const parsed = panes.ok ? panes.lines.map(parsePid) : [];
    if (parsed.length === 0 || parsed.includes(undefined)) {
      failures.push(`${name}: pane pid query failed or printed no usable pid`);
      continue;
    }
    servers.push(name);
    for (const pid of parsed) {
      if (pid !== undefined) {
        pids.add(pid);
      }
    }
  }

  // The status is not read: the liveness wait and SIGKILL decide.
  for (const name of servers) {
    runner.run('tmux', ['-L', name, 'kill-server']);
  }

  const waitForExit = (groups: number[], limit: number): number[] => {
    const deadline = now() + limit;
    let left = groups.filter(alive);
    while (left.length > 0 && now() < deadline) {
      sleep(POLL_MS);
      left = left.filter(alive);
    }
    return left;
  };

  let left = waitForExit([...pids], EXIT_WAIT_MS);
  for (const pid of left) {
    try {
      signalGroup(pid, 'SIGKILL');
    } catch {
      // The second wait reports a group that stayed alive.
    }
  }
  left = waitForExit(left, KILL_WAIT_MS);

  if (left.length > 0) {
    return { found: true, stopped: false, alive: left };
  }
  if (failures.length > 0) {
    return { found: 'unknown', reason: failures.join('; ') };
  }
  return servers.length > 0 ? { found: true, stopped: true } : { found: false };
}
