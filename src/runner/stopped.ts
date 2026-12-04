import { chmodSync, lstatSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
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

// The verdict written when a run is interrupted by SIGINT (dashboard Stop).
// indeterminate + error.stage "stopped" (a valid RUN_ERROR_STAGES member). The
// cell resolves to indeterminate instead of vanishing under the dead-pid rule.
// A failed credential removal replaces the error with its teardown error.
export function buildStoppedVerdict(
  id: StoppedIdentity,
  error: RunError = { stage: 'stopped', message: 'run interrupted by SIGINT' },
): FinalVerdict {
  return {
    schema: 1,
    final: 'indeterminate',
    final_reason: 'run stopped before completion',
    gauntlet: null,
    checks: [],
    error,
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
): void {
  writeFileSync(
    join(runDir, 'verdict.json'),
    `${JSON.stringify(buildStoppedVerdict(id, error), null, 2)}\n`,
  );
}

// What the CLI's SIGINT handler does before process.exit: that exit skips
// runInner's finally, so the copied Codex login is removed here
// (unconditionally), then the verdict is written. The run home is derived as
// runInner derives it. Returns the exit status: 2 for a clean stop, 1 when the
// login could not be removed, so the leak is never reported as a plain stop.
export function stopRunOnSigint(
  outRoot: string,
  runDir: string,
  id: StoppedIdentity,
): number {
  const runHomeDir = join(outRoot, 'workspaces', basename(runDir), 'home');
  try {
    removeRunCodexSecrets(runHomeDir);
  } catch {
    // The agent can leave .codex without owner write permission. Restore it
    // on the directory itself (a symlink was already unlinked by the removal,
    // and lstat keeps chmod from following one), then retry once.
    try {
      const codexDir = join(runHomeDir, '.codex');
      const st = lstatSync(codexDir, { throwIfNoEntry: false });
      if (st?.isDirectory()) {
        chmodSync(codexDir, (st.mode & 0o7777) | 0o700);
      }
      removeRunCodexSecrets(runHomeDir);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      writeStoppedVerdict(runDir, id, { stage: 'teardown', message });
      return 1;
    }
  }
  writeStoppedVerdict(runDir, id);
  return 2;
}
