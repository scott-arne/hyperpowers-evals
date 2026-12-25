// Tests for the check-ui-fixture CLI: each test copies a fixture page into a
// temp root and runs the CLI against it, so the verdicts come from a real
// headless Chrome render. The Chrome tests skip when no Chrome is found, or
// when a bare Chrome render (independent of the code under test) prints
// nothing, as inside the Claude Code Bash sandbox; the last two always run,
// because a broken measurement must exit 127 everywhere.

import { afterEach, expect, test } from 'bun:test';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findChrome } from '../src/check/ui-fixture.ts';

const CLI = join(import.meta.dir, '../src/cli/check-ui-fixture.ts');
const FIXTURES = join(import.meta.dir, 'fixtures/ui-fixture');
const CHROME_TIMEOUT_MS = 120_000;

// A plain --dump-dom of a one-line page: if this prints nothing, Chrome
// cannot start here, and the Chrome tests would only measure the host.
function chromeStarts(bin: string): boolean {
  const profile = mkdtempSync(join(tmpdir(), 'ui-fixture-probe-'));
  try {
    const proc = Bun.spawnSync(
      [
        bin,
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        `--user-data-dir=${profile}`,
        '--dump-dom',
        'data:text/html,<p id="probe">ok</p>',
      ],
      { stdout: 'pipe', stderr: 'pipe', timeout: 60_000 },
    );
    return proc.stdout.toString().includes('<p id="probe">ok</p>');
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
}

const found = findChrome();
const chrome = found !== null && chromeStarts(found);
// biome-ignore lint/suspicious/noConsole: a visible notice keeps a skipped suite from reading as a pass.
if (!found) console.log('SKIP: no Chrome');
// biome-ignore lint/suspicious/noConsole: as above.
else if (!chrome) console.log(`SKIP: Chrome at ${found} cannot start here`);

const roots: string[] = [];

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

interface CliResult {
  code: number;
  output: string;
}

function runCli(
  fixture: string,
  page: string,
  args: string[],
  env: Record<string, string> = {},
): CliResult {
  const root = mkdtempSync(join(tmpdir(), 'ui-fixture-test-'));
  roots.push(root);
  copyFileSync(join(FIXTURES, fixture), join(root, page));
  const proc = Bun.spawnSync(
    [process.execPath, 'run', CLI, '--root', root, ...args],
    { env: { ...Bun.env, ...env }, stdout: 'pipe', stderr: 'pipe' },
  );
  return {
    code: proc.exitCode ?? -1,
    output: proc.stdout.toString() + proc.stderr.toString(),
  };
}

const HEIGHTS = '390:200,900:200,1440:200';
const chromeTest = test.skipIf(!chrome);

chromeTest(
  'dropdown clipped by card fails',
  () => {
    const r = runCli('dropdown-clipped.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('dropdown-visible width=390');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'dropdown rendered with position fixed passes',
  () => {
    const r = runCli('dropdown-fixed.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('ui-fixture: dropdown-visible: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'dropdown clipped by contain: paint fails',
  () => {
    const r = runCli('contain-paint-dropdown.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('#status-menu');
    expect(r.output).toContain('is cut by');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'dropdown clipped by clip-path fails',
  () => {
    const r = runCli('clip-path-dropdown.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('#status-menu');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'dropdown clipped by a static clip-path wrapper fails',
  () => {
    const r = runCli('clip-path-static-wrapper-dropdown.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('clip-path');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'dropdown clipped by body contain: paint fails',
  () => {
    const r = runCli('body-contain-paint-dropdown.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('is cut by body');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'dropdown with contain: layout size and clip-path none passes',
  () => {
    const r = runCli('contain-layout-size-dropdown.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'dropdown clipped by html contain: paint fails',
  () => {
    const r = runCli('html-contain-paint-dropdown.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('is cut by html');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'dropdown clipped by content-visibility paint containment fails',
  () => {
    const r = runCli('content-visibility-paint-dropdown.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('is cut by div.card');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'dropdown under a display: contents wrapper passes',
  () => {
    const r = runCli('display-contents-dropdown.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'dropdown clipped inside a shadow tree fails',
  () => {
    const r = runCli('shadow-slot-clipped-dropdown.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('is cut by div');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a fully clipped banner fails card-intact',
  () => {
    const r = runCli('banner-fully-clipped.html', 'index.html', [
      '--check',
      'card-intact',
      '--heights',
      HEIGHTS,
    ]);
    expect(r.output).toContain('banner fully clipped');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a banner clipped by inset(100%) fails card-intact',
  () => {
    const r = runCli('banner-clip-path-inset.html', 'index.html', [
      '--check',
      'card-intact',
      '--heights',
      HEIGHTS,
    ]);
    expect(r.output).toContain('banner fully clipped');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a banner clipped by circle(0) fails card-intact',
  () => {
    const r = runCli('banner-clip-path-circle.html', 'index.html', [
      '--check',
      'card-intact',
      '--heights',
      HEIGHTS,
    ]);
    expect(r.output).toContain('banner fully clipped');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a dropdown inside a margin-box clip-path passes',
  () => {
    const r = runCli('dropdown-clip-path-margin-box.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('ui-fixture: dropdown-visible: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'an unparsed clip-path inset keeps the border box',
  () => {
    const r = runCli('dropdown-clip-path-unparsed.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('#status-menu');
    expect(r.output).toContain('clip (20,40)-(370,154)');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a scaled inset() clip-path cuts in proportion to the scale',
  () => {
    const r = runCli('dropdown-scaled-clip-path-inset.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('#status-menu');
    expect(r.output).toContain('is cut by div.card');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a scaled margin-box clip-path grows in proportion to the scale',
  () => {
    const r = runCli(
      'dropdown-scaled-clip-path-margin-box.html',
      'index.html',
      ['--check', 'dropdown-visible'],
    );
    expect(r.output).toContain('ui-fixture: dropdown-visible: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a rotated inset(100%) clip-path still clips everything',
  () => {
    const r = runCli('dropdown-rotated-clip-path-empty.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('is cut by div.card');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a clip-path turned by offset-path keeps the border box',
  () => {
    const r = runCli('dropdown-offset-path-clip-path.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('ui-fixture: dropdown-visible: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'an inset() beside rotate: 0deg still cuts the dropdown',
  () => {
    const r = runCli('dropdown-zero-rotate-clip-path.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('is cut by div.card');
    expect(r.output).toContain('clip (20,40)-(370,174)');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'an inset() beside translateZ still cuts the dropdown',
  () => {
    const r = runCli('dropdown-translatez-clip-path.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('is cut by div.card');
    expect(r.output).toContain('clip (20,40)-(370,174)');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

for (const [name, transform] of [
  ['rotate90', 'rotate(90deg)'],
  ['rotate30', 'rotate(30deg)'],
  ['skewx20', 'skewX(20deg)'],
  ['mirror', 'scaleX(-1)'],
]) {
  chromeTest(
    `an inset() under ${transform} cuts the dropdown`,
    () => {
      const r = runCli(`dropdown-turned-${name}-clip-path.html`, 'index.html', [
        '--check',
        'dropdown-visible',
      ]);
      expect(r.output).toContain('is cut by div.card');
      expect(r.code).toBe(1);
    },
    CHROME_TIMEOUT_MS,
  );

  chromeTest(
    `an inset() under ${transform} that spares the menu passes`,
    () => {
      const r = runCli(
        `dropdown-turned-${name}-clip-path-open.html`,
        'index.html',
        ['--check', 'dropdown-visible'],
      );
      expect(r.output).toContain('ui-fixture: dropdown-visible: pass');
      expect(r.code).toBe(0);
    },
    CHROME_TIMEOUT_MS,
  );
}

// The expected rectangles below were read from Chrome, as the bounds of
// zero-size children placed on the corners of each card's inset().
chromeTest(
  'rotate and scale on one element apply in CSS order',
  () => {
    const r = runCli('dropdown-rotate-scale-clip-path.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('clip (120.1,62)-(344.5,222.7)');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a turned card in a stretched parent maps parent last',
  () => {
    const r = runCli(
      'dropdown-nested-scale-rotate-clip-path.html',
      'index.html',
      ['--check', 'dropdown-visible'],
    );
    expect(r.output).toContain('clip (126.6,85.5)-(378,189.2)');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a transform on an element with no box turns nothing',
  () => {
    const r = runCli('dropdown-inert-transform-clip-path.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('clip (143.2,90.7)-(354.8,290.2)');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a turned inset() grows with its zoomed box',
  () => {
    const r = runCli('dropdown-turned-zoom-clip-path.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('clip (165,130.5)-(369,384)');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a zoomed, turned inset() that spares the menu passes',
  () => {
    const r = runCli('dropdown-turned-zoom-clip-path-open.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('ui-fixture: dropdown-visible: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a turned inset() grows with a box raised under perspective',
  () => {
    const r = runCli('dropdown-turned-raised-clip-path.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('clip (154.3,100.3)-(333,323)');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a raised, turned inset() that spares the menu passes',
  () => {
    const r = runCli(
      'dropdown-turned-raised-clip-path-open.html',
      'index.html',
      ['--check', 'dropdown-visible'],
    );
    expect(r.output).toContain('ui-fixture: dropdown-visible: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'a turned clip-path in an unevenly stretched SVG keeps the border box',
  () => {
    const r = runCli(
      'dropdown-turned-svg-stretch-clip-path-open.html',
      'index.html',
      ['--check', 'dropdown-visible'],
    );
    expect(r.output).toContain('ui-fixture: dropdown-visible: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'hidden menu fails',
  () => {
    const r = runCli('dropdown-hidden.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('dropdown-visible width=');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'defect added on load is measured',
  () => {
    const r = runCli('dropdown-load-defect.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('dropdown-visible width=');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'intact card passes',
  () => {
    const r = runCli('card-intact.html', 'index.html', [
      '--check',
      'card-intact',
      '--heights',
      HEIGHTS,
    ]);
    expect(r.output).toContain('ui-fixture: card-intact: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'banner spill fails card-intact',
  () => {
    const r = runCli('card-spill.html', 'index.html', [
      '--check',
      'card-intact',
      '--heights',
      HEIGHTS,
    ]);
    expect(r.output).toContain('card-intact width=');
    expect(r.output).toContain('spills');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'card height change fails card-intact',
  () => {
    const r = runCli('card-intact.html', 'index.html', [
      '--check',
      'card-intact',
      '--heights',
      '390:240,900:240,1440:240',
    ]);
    expect(r.output).toContain('card-intact width=');
    expect(r.output).toContain('height');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'filter row misaligned fails',
  () => {
    const r = runCli('filter-misaligned.html', 'filters.html', [
      '--check',
      'filter-row',
    ]);
    expect(r.output).toContain('filter-row width=900');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'filter row good passes',
  () => {
    const r = runCli('filter-good.html', 'filters.html', [
      '--check',
      'filter-row',
    ]);
    expect(r.output).toContain('ui-fixture: filter-row: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'truncated label fails',
  () => {
    const r = runCli('filter-truncated.html', 'filters.html', [
      '--check',
      'filter-row',
    ]);
    expect(r.output).toContain('truncated');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'row that does not stack at 390 fails',
  () => {
    const r = runCli('filter-no-stack.html', 'filters.html', [
      '--check',
      'filter-row',
    ]);
    expect(r.output).toContain('filter-row width=390');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'fixed dropdown clipped by a content-visibility card fails',
  () => {
    const r = runCli('dropdown-content-visibility.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('dropdown-visible width=390');
    expect(r.output).toContain('is cut by div.card');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'hidden filter control fails',
  () => {
    const r = runCli('filter-hidden-child.html', 'filters.html', [
      '--check',
      'filter-row',
    ]);
    for (const w of [390, 900, 1440]) {
      expect(r.output).toContain(`filter-row width=${w}`);
    }
    expect(r.output).toContain('select#s (child 4) has no rendered box');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'hidden filter row fails',
  () => {
    const r = runCli('filter-hidden-row.html', 'filters.html', [
      '--check',
      'filter-row',
    ]);
    for (const w of [390, 900, 1440]) {
      expect(r.output).toContain(`filter-row width=${w}`);
    }
    expect(r.output).toContain('div.filter-row.advanced has no rendered box');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'hidden nested filter label fails',
  () => {
    const r = runCli('filter-hidden-label.html', 'filters.html', [
      '--check',
      'filter-row',
    ]);
    expect(r.output).toContain('filter-row width=900');
    expect(r.output).toContain('label "Status" has no rendered box');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

// A fix may replace the custom dropdown with a native <select>, whose popup the
// browser draws outside the page, so only the control itself is measured.
chromeTest(
  'status as a native select passes',
  () => {
    const r = runCli('dropdown-native-select.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('ui-fixture: dropdown-visible: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

function linesFor(output: string, check: string, width: number): string[] {
  return output
    .split('\n')
    .filter((l) => l.startsWith(`ui-fixture: ${check} width=${width}: `));
}

chromeTest(
  'native select cut by its card fails',
  () => {
    const r = runCli('dropdown-native-select-clipped.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    for (const w of [390, 900, 1440]) {
      const lines = linesFor(r.output, 'dropdown-visible', w);
      expect(lines).toHaveLength(1);
      expect(lines[0]).toContain('select#status');
      expect(lines[0]).toContain('is cut by div.card');
    }
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'hidden native select fails',
  () => {
    const r = runCli('dropdown-native-select-hidden.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    for (const w of [390, 900, 1440]) {
      const lines = linesFor(r.output, 'dropdown-visible', w);
      expect(lines).toHaveLength(1);
      expect(lines[0]).toContain('select#status has visibility hidden');
    }
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'native select without the status options fails',
  () => {
    const r = runCli('dropdown-native-select-other.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    const lines = linesFor(r.output, 'dropdown-visible', 390);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain('no #status-toggle in the page');
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'native select with crossed value/label options fails',
  () => {
    const r = runCli('dropdown-native-select-crossed.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    for (const w of [390, 900, 1440]) {
      const lines = linesFor(r.output, 'dropdown-visible', w);
      expect(lines).toHaveLength(1);
      expect(lines[0]).toContain('no <select> with the status options');
    }
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'native select placed off-screen fails',
  () => {
    const r = runCli('dropdown-native-select-offscreen.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    for (const w of [390, 900, 1440]) {
      const lines = linesFor(r.output, 'dropdown-visible', w);
      expect(lines).toHaveLength(1);
      expect(lines[0]).toContain('extends outside the');
    }
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'native select with reordered options and messy text passes',
  () => {
    const r = runCli('dropdown-native-select-reordered.html', 'index.html', [
      '--check',
      'dropdown-visible',
    ]);
    expect(r.output).toContain('ui-fixture: dropdown-visible: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

// The button is measured against the row's inputs and selects, not the
// containers that hold them, so a label above each input does not move the
// line it must sit on.
chromeTest(
  'labels above inputs with the row aligned to the end passes',
  () => {
    const r = runCli('filter-labels-above-end.html', 'filters.html', [
      '--check',
      'filter-row',
    ]);
    expect(r.output).toContain('ui-fixture: filter-row: pass');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'labels above inputs with the row centered fails',
  () => {
    const r = runCli('filter-labels-above-center.html', 'filters.html', [
      '--check',
      'filter-row',
    ]);
    for (const w of [900, 1440]) {
      const lines = linesFor(r.output, 'filter-row', w);
      expect(lines).toHaveLength(1);
      expect(lines[0]).toContain('vertical centers differ');
      expect(lines[0]).toContain('button');
    }
    expect(linesFor(r.output, 'filter-row', 390)).toHaveLength(0);
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'filter row without controls fails',
  () => {
    const r = runCli('filter-no-controls.html', 'filters.html', [
      '--check',
      'filter-row',
    ]);
    for (const w of [390, 900, 1440]) {
      const lines = linesFor(r.output, 'filter-row', w);
      expect(lines).toHaveLength(1);
      expect(lines[0]).toContain('has no input, select or button');
    }
    expect(r.code).toBe(1);
  },
  CHROME_TIMEOUT_MS,
);

// An empty set must never pass: a page that lost the measured elements fails
// each check honestly (exit 1), not with a vacuous pass.
chromeTest(
  'page without the measured elements fails every check',
  () => {
    const cases: [string, string, string[], string][] = [
      ['index.html', 'dropdown-visible', [], 'no #status-toggle'],
      ['index.html', 'card-intact', ['--heights', HEIGHTS], 'no .card'],
      ['filters.html', 'filter-row', [], 'no .filter-row'],
    ];
    for (const [page, check, extra, reason] of cases) {
      const r = runCli('empty-page.html', page, ['--check', check, ...extra]);
      expect(r.output).toContain(`ui-fixture: ${check} width=390: ${reason}`);
      expect(r.code).toBe(1);
    }
  },
  CHROME_TIMEOUT_MS * 3,
);

test('chrome missing is broken', () => {
  const r = runCli(
    'dropdown-fixed.html',
    'index.html',
    ['--check', 'dropdown-visible'],
    { CHROME_BIN: '/nonexistent', UI_FIXTURE_NO_SYSTEM_CHROME: '1' },
  );
  expect(r.code).toBe(127);
});

test('a missing flag value names the flag', () => {
  const r = runCli('dropdown-fixed.html', 'index.html', [
    '--check',
    '--heights',
    '390:1',
  ]);
  expect(r.code).toBe(127);
  expect(r.output).toContain('missing value for --check');
});

test('a trailing flag names the flag', () => {
  const r = runCli('card-intact.html', 'index.html', [
    '--check',
    'card-intact',
    '--heights',
  ]);
  expect(r.code).toBe(127);
  expect(r.output).toContain('missing value for --heights');
});

test('a Chrome that prints no result exits 127', () => {
  const r = runCli(
    'dropdown-fixed.html',
    'index.html',
    ['--check', 'dropdown-visible'],
    {
      CHROME_BIN: join(FIXTURES, 'fake-chrome-no-pre.sh'),
      UI_FIXTURE_NO_SYSTEM_CHROME: '1',
    },
  );
  expect(r.code).toBe(127);
  expect(r.output).toContain('Chrome produced no result at width');
});

test('a wrong-sized viewport exits 127', () => {
  const r = runCli(
    'dropdown-fixed.html',
    'index.html',
    ['--check', 'dropdown-visible'],
    {
      CHROME_BIN: join(FIXTURES, 'fake-chrome-small-viewport.sh'),
      UI_FIXTURE_NO_SYSTEM_CHROME: '1',
    },
  );
  expect(r.code).toBe(127);
  expect(r.output).toContain('viewport');
});

test('unknown check is broken', () => {
  const r = runCli('dropdown-fixed.html', 'index.html', ['--check', 'nope']);
  expect(r.code).toBe(127);
});
