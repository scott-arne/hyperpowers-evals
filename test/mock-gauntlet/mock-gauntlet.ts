#!/usr/bin/env bun
// test/mock-gauntlet/mock-gauntlet.ts
//
// A zero-token stand-in for the real `gauntlet` binary. The runner spawns the
// literal `gauntlet` (see test/mock-gauntlet/gauntlet), which execs this file.
// Given MOCK_GAUNTLET_FIXTURE, it drops a canned result.json (+ usage.jsonl if
// present) into the project dir's gauntlet-agent results, and a canned claude
// session log under $QUORUM_AGENT_HOME/.claude/projects so the runner's
// snapshot/diff sees it, then exits 0. It emulates:
//   gauntlet run <story> --adapter tui --target <t> --project-dir <dir>
//           --state-dir gauntlet-agent --silent [--max-time ...] [...]
// The special `hang` fixture is the exception: it parks (see below) so the
// graceful-SIGINT receiver test can interrupt the runner mid-flight.
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const pdIdx = argv.indexOf('--project-dir');
const projectDir = pdIdx >= 0 ? argv[pdIdx + 1] : undefined;
const fixture = process.env['MOCK_GAUNTLET_FIXTURE'];
if (projectDir === undefined || fixture === undefined) {
  console.error('mock-gauntlet: need --project-dir and MOCK_GAUNTLET_FIXTURE');
  process.exit(2);
}

// Repeat-run support: each `quorum run` trial execs this file afresh, so
// "hang on trial 2" needs state outside the process. MOCK_GAUNTLET_COUNTER
// names a file the test owns; this increments it and returns the 1-based
// invocation number. With MOCK_GAUNTLET_HANG_AFTER=k, invocations 1..k use the
// declared fixture and every later one parks in hang mode.
let invocation = 0;
const counterPath = process.env['MOCK_GAUNTLET_COUNTER'];
if (counterPath !== undefined) {
  invocation = existsSync(counterPath)
    ? Number.parseInt(readFileSync(counterPath, 'utf8').trim(), 10) + 1
    : 1;
  writeFileSync(counterPath, `${invocation}\n`);
}
const hangAfterRaw = process.env['MOCK_GAUNTLET_HANG_AFTER'];
const effectiveFixture =
  hangAfterRaw !== undefined && invocation > Number.parseInt(hangAfterRaw, 10)
    ? 'hang'
    : fixture;

// `hang` mode: the graceful-SIGINT receiver test (test/cli-run-sigint.test.ts)
// needs the runner parked mid-invokeGauntlet with a live gauntlet child. Instead
// of dropping a result and exiting, write a marker (carrying this mock's pid) so
// the test can poll for readiness without a fixed-sleep race, install a SIGINT
// handler that exits non-zero — the runner's onSigint forwards SIGINT here, so
// catching it proves the forward landed and leaves no orphan — then sleep long
// enough to be interrupted. No fixture dir is read in this mode.
if (effectiveFixture === 'hang') {
  // Record which signal landed so a test can prove the runner forwarded the
  // signal it received, not merely some terminating one.
  for (const [name, exitCode] of [
    ['SIGINT', 130],
    ['SIGTERM', 143],
  ] as const) {
    process.once(name, () => {
      writeFileSync(join(projectDir, 'mock-gauntlet-hang.signal'), `${name}\n`);
      process.exit(exitCode);
    });
  }
  writeFileSync(join(projectDir, 'mock-gauntlet-hang.pid'), `${process.pid}\n`);
  // Long enough to be interrupted; a guard timeout (well under the test's
  // bounded wait) keeps a leaked mock from lingering if the signal never lands.
  setTimeout(() => {
    process.exit(0);
  }, 60_000);
} else {
  // MOCK_GAUNTLET_FORGE_FIXTURE_HEAD stands in for a Coding-Agent that can write
  // the run record: note whether the runner has already written fixture-head,
  // then plant a forged id there.
  const forged = process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'];
  if (forged !== undefined) {
    const headPath = join(projectDir, 'fixture-head');
    writeFileSync(
      join(projectDir, 'fixture-head-seen-while-running'),
      existsSync(headPath) ? 'present\n' : 'absent\n',
    );
    if (process.env['MOCK_GAUNTLET_FORGE_AS_DIR'] !== undefined) {
      // A non-empty directory at the path: rmSync without recursive throws EISDIR.
      mkdirSync(headPath, { recursive: true });
      writeFileSync(join(headPath, 'x'), 'x\n');
    } else {
      writeFileSync(headPath, `${forged}\n`);
    }
  }

  // MOCK_GAUNTLET_FIXTURE_DIR overrides fixtures/<name> with an absolute dir.
  // The stdout-flush regression test needs a result.json far larger than
  // anything worth committing under fixtures/, so it builds one in a temp dir.
  const fixtureDir =
    process.env['MOCK_GAUNTLET_FIXTURE_DIR'] ??
    join(import.meta.dir, 'fixtures', effectiveFixture);

  // 1) gauntlet result artifacts: <project-dir>/gauntlet-agent/results/<runId>/.
  const runId = `mock_${effectiveFixture}_0000`;
  const resultsDir = join(projectDir, 'gauntlet-agent', 'results', runId);
  mkdirSync(resultsDir, { recursive: true });
  cpSync(join(fixtureDir, 'result.json'), join(resultsDir, 'result.json'));
  const usageSrc = join(fixtureDir, 'usage.jsonl');
  if (existsSync(usageSrc)) {
    cpSync(usageSrc, join(resultsDir, 'usage.jsonl'));
  }

  // 2) canned coding-agent session log into
  // $QUORUM_AGENT_HOME/.claude/projects/mock/<runId>.jsonl. That dir is under the
  // resolved session_log_dir (${QUORUM_AGENT_HOME}/.claude/projects), where the
  // real claude writes via its $HOME/.claude default, so the runner diffs it in.
  const sessionSrc = join(fixtureDir, 'claude-session.jsonl');
  if (existsSync(sessionSrc)) {
    const agentHome = process.env['QUORUM_AGENT_HOME'];
    if (agentHome !== undefined && agentHome !== '') {
      const dest = join(agentHome, '.claude', 'projects', 'mock');
      mkdirSync(dest, { recursive: true });
      cpSync(sessionSrc, join(dest, `${runId}.jsonl`));
    }
  }

  process.exit(0);
}
