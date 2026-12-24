import { existsSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { type AgentStop, stopRunTmuxServer } from '../agents/agy-teardown.ts';
import type {
  FinalVerdict,
  Provenance,
  RunError,
  Trial,
} from '../contracts/verdict.ts';
import { removeRunCodexSecrets } from './index.ts';

export interface StoppedIdentity {
  readonly scenario: string;
  readonly codingAgent: string;
  readonly startedAt: string;
  // Repeat-run provenance for the interrupted trial. The interrupted trial is
  // the one whose position in the sequence matters most — without the stamp it
  // is the single verdict in the group that cannot be placed.
  readonly trial?: Trial;
  // The harness provenance the runner captured, handed over in memory
  // (onProvenance). provenance.json sits in a directory the Coding-Agent can
  // write, so a stopped verdict never reads it back; a run interrupted before
  // the capture has none.
  readonly provenance?: Provenance;
}

// The verdict written when a run is interrupted by SIGINT (dashboard Stop) or
// SIGTERM (a campaign launcher being stopped forwards it).
// indeterminate + error.stage "stopped" (a valid RUN_ERROR_STAGES member). The
// cell resolves to indeterminate instead of vanishing under the dead-pid rule.
// An agent not confirmed stopped, or a Codex login that could not be removed,
// replaces the error with a teardown error.
export function buildStoppedVerdict(
  id: StoppedIdentity,
  error?: RunError,
  signal: 'SIGINT' | 'SIGTERM' = 'SIGINT',
): FinalVerdict {
  // The default is built here, not as a parameter default: a default cannot
  // read the later `signal` parameter.
  const stopError: RunError = error ?? {
    stage: 'stopped',
    message: `run interrupted by ${signal}`,
  };
  return {
    schema: 1,
    final: 'indeterminate',
    final_reason: 'run stopped before completion',
    gauntlet: null,
    checks: [],
    error: stopError,
    economics: null,
    scenario: id.scenario,
    coding_agent: id.codingAgent,
    started_at: id.startedAt,
    finished_at: new Date().toISOString(),
    ...(id.trial !== undefined ? { trial: id.trial } : {}),
    ...(id.provenance !== undefined ? { provenance: id.provenance } : {}),
  };
}

export function writeStoppedVerdict(
  runDir: string,
  id: StoppedIdentity,
  error?: RunError,
  signal: 'SIGINT' | 'SIGTERM' = 'SIGINT',
): void {
  writeFileSync(
    join(runDir, 'verdict.json'),
    `${JSON.stringify(buildStoppedVerdict(id, error, signal), null, 2)}\n`,
  );
}

// `stopRunTmuxServer`, with a failure to inspect reported as an answer instead
// of thrown out of the signal handler.
export function defaultStopAgent(
  runDir: string,
  stop: (runDir: string) => AgentStop = stopRunTmuxServer,
): AgentStop {
  try {
    return stop(runDir);
  } catch (e: unknown) {
    const reason = e instanceof Error ? e.message : String(e);
    return { found: 'unknown', reason };
  }
}

// Why the login stays, or undefined when the agent is not running. A running
// agent could swap directories under the removal or write the login again.
function keptLoginError(
  outRoot: string,
  runDir: string,
  stop: AgentStop,
): RunError | undefined {
  let message: string;
  if (stop.found === 'unknown') {
    message = `could not confirm the Coding-Agent stopped (${stop.reason})`;
  } else if (stop.found && !stop.stopped) {
    message = `Coding-Agent still running after SIGKILL (process groups ${stop.alive.join(',')})`;
  } else {
    return undefined;
  }
  const codexDir = join(
    outRoot,
    'workspaces',
    basename(runDir),
    'home',
    '.codex',
  );
  if (existsSync(codexDir)) {
    message += `; Codex login left at ${codexDir}`;
  }
  return { stage: 'teardown', message };
}

// What the CLI's SIGINT/SIGTERM handler does before process.exit: that exit skips
// runInner's finally, so the agent is stopped and the copied Codex login and
// config are removed here, then the verdict is written. The agent's tmux server
// is stopped first; the secrets are removed only when it is confirmed stopped or
// there is no such server (by the same quarantine-and-remove step as in the
// finally, which restores a non-writable .codex itself and refuses a
// substituted run home). Returns the exit status: 2 for a clean stop, 1 when
// the agent could not be confirmed stopped, which leaves any login in place, or
// the secrets could not be removed, so neither is reported as a plain stop.
export function stopRunOnSigint(
  outRoot: string,
  runDir: string,
  id: StoppedIdentity,
  signal: 'SIGINT' | 'SIGTERM' = 'SIGINT',
  stopAgent: (runDir: string) => AgentStop = defaultStopAgent,
): number {
  const kept = keptLoginError(outRoot, runDir, stopAgent(runDir));
  if (kept !== undefined) {
    writeStoppedVerdict(runDir, id, kept);
    return 1;
  }
  try {
    removeRunCodexSecrets(outRoot, runDir);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    writeStoppedVerdict(runDir, id, { stage: 'teardown', message });
    return 1;
  }
  writeStoppedVerdict(runDir, id, undefined, signal);
  return 2;
}
