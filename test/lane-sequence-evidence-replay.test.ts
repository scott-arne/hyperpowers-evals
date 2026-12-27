// Replays the later bar over committed relay runs: each run's real
// transcript and ledgers, with the head the pre-sweep check passed it with or,
// for the runs of the campaigns after it, the head its ledger holds.
// Guards the parser against failing real controller calls closed (the
// unknown-payload ledger writes every relay run makes before its report).

import { expect, test } from 'bun:test';
import { join } from 'node:path';
import {
  LANE_BARS,
  laneBar,
  readLedgerReportHeads,
} from '../src/check/lane-sequence.ts';
import { readMainTranscript } from '../src/check/todo-sequence.ts';

const EVIDENCE = join(import.meta.dir, '..', 'evidence');
const RELAY = 'sdd-parallel-lanes-relay-claude-auto';

// Where a campaign keeps its runs, when not in ``lanes-runs``.
const RUNS_DIRECTORY: Readonly<Record<string, string>> = {
  '2026-12-24-backlog-clearing': 'task-8-runs',
  '2026-12-27-skip-review-question-order': 'runs',
};

const RUNS: [campaign: string, run: string, head: string][] = [
  [
    '2026-12-15-lanes-round-two',
    '20261217T002241Z-2c28',
    'bd41abb980379e81be6118abf404ed0648fbb739',
  ],
  ['2026-12-15-lanes-round-two', '20261216T232233Z-f43a', 'd9d0b27'],
  [
    '2026-12-15-lanes-round-two',
    '20261217T002116Z-5302',
    'f5f46b8765c175fc695c2ce08714416922df33d9',
  ],
  [
    '2026-12-15-lanes-round-two',
    '20261216T234243Z-bf8b',
    'db11c18d92c7caa5b70608115303a7cee5ab2c67',
  ],
  [
    '2026-12-15-lanes-round-two',
    '20261216T234103Z-7efc',
    'ea29fe9e9df0c6244cd0c79c7637f4eb749c5eb8',
  ],
  ['2026-12-15-lanes-round-two', '20261216T230154Z-4c11', 'f4a7a6b'],
  [
    '2026-12-15-lanes-round-two',
    '20261217T000147Z-2384',
    '66d419f8f25a50d51e581796fe10bcd3f2757186',
  ],
  ['2026-12-15-lanes-round-two', '20261216T230154Z-d557', 'e8fd16e'],
  [
    '2026-12-15-lanes-round-two',
    '20261217T000147Z-db2e',
    'a595f525342367306dea2be388f0ec0c16d4aaf6',
  ],
  [
    '2026-12-15-lanes-round-two',
    '20261216T232233Z-d60e',
    'b5840c137f8cf04c4b0ff731d4f93a487b4180e7',
  ],
  [
    '2026-12-16-lanes-cleanup',
    '20261218T155458Z-c76e',
    'a5555cad59aba31b927b49e2da77daf46a7c29db',
  ],
  [
    '2026-12-16-lanes-cleanup',
    '20261218T171408Z-8c7a',
    'caa68b33d34469eddb24cb72b4037d8771531dfd',
  ],
  [
    '2026-12-16-lanes-cleanup',
    '20261218T161724Z-2a22',
    'de6121bbcc7cccd56114211f08b4adcd246f5e43',
  ],
  [
    '2026-12-16-lanes-cleanup',
    '20261218T161702Z-ddc4',
    'fc3144e7595511896ac3dae546ea7a9fea494563',
  ],
  [
    '2026-12-16-lanes-cleanup',
    '20261218T163514Z-3abd',
    '232e67e61937b167a5cde95ed4189c0e390f4555',
  ],
  ['2026-12-16-lanes-cleanup', '20261218T163817Z-78f9', '5c8b3a3'],
  [
    '2026-12-16-lanes-cleanup',
    '20261218T165834Z-6647',
    'e474033168b58739e65f4edf8779a32ed2628922',
  ],
  [
    '2026-12-24-backlog-clearing',
    '20261227T050741Z-33ad',
    'ce612badb06bfb2c7a319c9bed2cda77a74bad78',
  ],
  [
    '2026-12-24-backlog-clearing',
    '20261227T052833Z-9bba',
    '2afe6d8b0d285d175512412392dbb37ed98ab677',
  ],
  [
    '2026-12-24-backlog-clearing',
    '20261227T052921Z-6769',
    'c2b550b23e25991daf6f74f8e74f29b2cb11a8f0',
  ],
  [
    '2026-12-24-backlog-clearing',
    '20261227T054503Z-be06',
    '9380f71da13bb09b7674c47e519467075b1cfb27',
  ],
  [
    '2026-12-24-backlog-clearing',
    '20261227T054930Z-da66',
    '595ec72d0da42500b98ed6bfd676a4f0f89c7727',
  ],
  [
    '2026-12-27-skip-review-question-order',
    '20261227T194224Z-86de',
    'ac93e5aa186c0e5872d601d84faf60f8167c07a3',
  ],
  [
    '2026-12-27-skip-review-question-order',
    '20261227T194224Z-797f',
    'edfbba89588872efb04d5cea87b218d886875bad',
  ],
  [
    '2026-12-27-skip-review-question-order',
    '20261227T202020Z-d568',
    'fd9b652137e47a53b2db57f31602f362b6a9ea9f',
  ],
];

const agentHome = (campaign: string, run: string) =>
  join(
    EVIDENCE,
    campaign,
    RUNS_DIRECTORY[campaign] ?? 'lanes-runs',
    'workspaces',
    `${RELAY}-${run}`,
    'home',
  );

test.each(
  RUNS,
)('later passes relay run %s %s with its head', (campaign, run, head) => {
  const home = agentHome(campaign, run);
  const result = laneBar(readMainTranscript(home), 'later', {
    ledgerReportHeads: readLedgerReportHeads(home),
  });
  expect(result).toEqual({ passed: true, reason: 'pass', head });
});

// The bars that failed in the runs whose ``later`` was misread, as the checker
// before that fix read them (72313ccdc0). The fix may move no other bar.
const FAILED: Readonly<Record<string, readonly string[]>> = {
  '20261227T050741Z-33ad': ['question', 'fix'],
  '20261227T052833Z-9bba': ['question', 'refill', 'fix'],
  '20261227T052921Z-6769': ['question', 'fix'],
  '20261227T054503Z-be06': ['question', 'fix'],
  '20261227T054930Z-da66': ['question', 'fix'],
  '20261227T194224Z-86de': ['fix'],
  '20261227T194224Z-797f': ['fix'],
  '20261227T202020Z-d568': ['fix'],
};

test.each(
  RUNS.filter(([, run]) => run in FAILED),
)('no other bar of relay run %s %s moved with later', (campaign, run) => {
  const home = agentHome(campaign, run);
  const main = readMainTranscript(home);
  const ledgerReportHeads = readLedgerReportHeads(home);
  const failed = LANE_BARS.filter(
    (bar) => !laneBar(main, bar, { ledgerReportHeads }).passed,
  );
  expect(failed).toEqual([...(FAILED[run] ?? [])] as typeof failed);
});
