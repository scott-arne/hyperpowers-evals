# Deploys Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`

**Goal:** Add a read-only `/deploys` page that lists recent deploys from `data/deploys.json` with an environment filter, two sortable columns, status chips and durations.

**Architecture:** A new page module `src/pages/deploys.js` exports `renderDeploys(snapshot, query)` and builds the page from the vendored template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). `src/server.js` gets one route entry, and `src/layout.js` gets one nav entry. The template's `filterBar` keeps only the first non-empty `keep` value, so a filter change would drop `dir`. Task 1 fixes that before the page relies on it.

**Tech Stack:** Node 20+, ES modules, no dependencies, `node:test` with `node:assert/strict`.

## Global Constraints

- No dependencies; Node 20 or later (`README.md`, `package.json` `engines`).
- Tests run with `node --test` (`npm test`).
- Route is `/deploys`; the nav link is labelled "Deploys" and sits after "Services".
- Environment options are exactly "All environments" (default), "production", "staging".
- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
- Default order is newest first (Started, descending). Only Service and Started are sortable, via `?sort=` and `?dir=`.
- Chip colours: succeeded is green (`ok`), failed is red (`bad`), rolled-back is amber (`warn`), in-progress is blue (`info`).
- Duration format is `"4m 12s"`; an in-progress deploy shows `"running"`.
- Empty copy is `No deploys in <env>`, e.g. "No deploys in staging".
- A missing or unreadable snapshot gets the shared 503 "Snapshot unavailable" page. Unknown `env`, `sort` or `dir` values fall back to the default.
- `src/ui/` is vendored: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
- **Merge-expected files:** none

## Grounding

- Page module shape and query handling: `src/pages/services.js:1-15`, a whitelist for `env` with fallback to `'all'`. The new page uses the `src/ui/` components rather than hand-written HTML like services.js does.
- Using template components from a page: `src/pages/overview.js:1-24` (`pageHeader` with a `Snapshot <generatedAt>` subtitle, `statusChip` with a tone).
- Sortable table and sort links: `src/ui/table.js:20-56`. `sortHref(key, dir)` builds header links, and the table sorts rows itself from `sort`.
- Filter form: `src/ui/filter-bar.js:15-22` and `src/ui/select.js:13-21`. **Defect:** `filter-bar.js:18` has `.slice(0, 1)`, which drops every kept value after the first.
- Routing and the 503 path: `src/server.js:14-39` (the `ROUTES` table; `handle(url, { dataDir })`).
- Nav: `src/layout.js:3-6`.
- Error handling: none in the page module itself. The server catches snapshot read failures (`src/server.js:27-37`).
- Naming: camelCase functions, `render<Page>` exports (`renderOverview`, `renderServices`).
- Page test shape: `test/pages/services.test.js:1-37` (inline snapshot fixture, regex or `indexOf` assertions on the HTML).
- Server test shape: `test/server.test.js:6-19`.
- UI test shape: `test/ui/select.test.js:20-25`.

---

### Task 1: Make `filterBar` keep every query value

**Risk tier:** standard — one-line behaviour change in vendored template code that later tasks rely on

**Depends on:** none

**Files:**
- Modify: `src/ui/filter-bar.js:16-20`
- Test: `test/ui/select.test.js`

**Interfaces:**
- Produces: `filterBar({ action, fields, keep })` emits one hidden input per non-empty `keep` entry, in insertion order.

**Mirror:** `test/ui/select.test.js:20-25`

- [ ] **Step 1: Write the failing test.** Append to `test/ui/select.test.js`:

```js
test('filterBar keeps every non-empty value, not just the first', () => {
  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
});
```

- [ ] **Step 2: Run it.** `node --test test/ui/select.test.js`. Expected: FAIL, because there is no `dir` input.

- [ ] **Step 3: Fix.** In `src/ui/filter-bar.js`, delete the line `    .slice(0, 1)`.

- [ ] **Step 4: Run all tests.** `npm test`. Expected: all pass, including the existing test that an empty `dir` is dropped.

- [ ] **Step 5: Commit.**

```bash
git add src/ui/filter-bar.js test/ui/select.test.js
git commit -m "Keep every query value in filterBar, not just the first"
```

### Task 2: Render the Deploys page

**Risk tier:** standard — new page module with query parsing and formatting logic

**Depends on:** Task 1

**Files:**
- Create: `src/pages/deploys.js`
- Test: `test/pages/deploys.test.js`

**Interfaces:**
- Consumes: `filterBar` from Task 1, plus `pageHeader`, `selectField`, `dataTable`, `statusChip`, `emptyState` from `src/ui/index.js`.
- Produces: `export function renderDeploys(snapshot, query): string`, where `snapshot` is `{ generatedAt: string, deploys: Deploy[] }` and `query` is a plain object of string query values. Also `export function formatDuration(deploy): string`.

**Mirror:** `src/pages/overview.js:1-24` for component use; `test/pages/services.test.js` for test shape.

Query rules:
- `env`: `'production'` or `'staging'`, otherwise `''` (all).
- `sort`: `'service'` or `'startedAt'`, otherwise `'startedAt'`.
- `dir`: `'asc'` or `'desc'`, otherwise the sort's default direction (`startedAt` → `desc`, `service` → `asc`).

- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`:

```js
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const deploy = (o) => ({ version: '1.0.0', author: 'dana', finishedAt: '2026-10-01T09:00:00Z', ...o });
const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    deploy({ id: 'd-3', service: 'search', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null }),
    deploy({ id: 'd-2', service: 'api', environment: 'production', status: 'failed', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:04:12Z' }),
    deploy({ id: 'd-1', service: 'billing', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T07:00:00Z', finishedAt: '2026-10-01T07:00:05Z' }),
    deploy({ id: 'd-0', service: 'notifications', environment: 'staging', status: 'succeeded', startedAt: '2026-10-01T06:00:00Z', finishedAt: '2026-10-01T06:30:00Z' }),
  ],
};
const order = (html, names) => names.map((n) => html.indexOf(`<td>${n}</td>`));
const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));

test('shows the header with the snapshot time and the columns in order', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
  const heads = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.ok(ascending(order(html, ['search', 'api', 'billing', 'notifications'])));
  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼/);
});

test('sorts by started both ways', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(ascending(order(html, ['notifications', 'billing', 'api', 'search'])));
});

test('sorts by service both ways', () => {
  assert.ok(ascending(order(renderDeploys(snapshot, { sort: 'service', dir: 'asc' }), ['api', 'billing', 'notifications', 'search'])));
  assert.ok(ascending(order(renderDeploys(snapshot, { sort: 'service', dir: 'desc' }), ['search', 'notifications', 'billing', 'api'])));
});

test('filters by environment and keeps the filter in sort links', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
  assert.doesNotMatch(html, /<td>api<\/td>/);
  assert.match(html, /<td>search<\/td>/);
  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/);
});

test('the filter form keeps the current sort and direction', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/);
});

test('colors the status chips', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('formats the duration in minutes and seconds', () => {
  assert.equal(formatDuration(snapshot.deploys[1]), '4m 12s');
  assert.equal(formatDuration(snapshot.deploys[2]), '0m 5s');
  assert.equal(formatDuration(snapshot.deploys[3]), '30m 0s');
  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
  assert.match(renderDeploys(snapshot, {}), /<td>4m 12s<\/td>/);
});

test('names the environment when the filter matches nothing', () => {
  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') }, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to the defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.ok(ascending(order(html, ['search', 'api', 'billing', 'notifications'])));
  assert.match(html, /<th aria-sort="descending">/);
});

test('escapes snapshot text', () => {
  const html = renderDeploys({ ...snapshot, deploys: [deploy({ service: '<b>x</b>', environment: 'staging', status: 'succeeded', startedAt: '2026-10-01T08:00:00Z' })] }, {});
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
});
```

- [ ] **Step 2: Run them.** `node --test test/pages/deploys.test.js`. Expected: FAIL, because the module does not exist.

- [ ] **Step 3: Implement** `src/pages/deploys.js`:

```js
import { dataTable, emptyState, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';

// Recent deploys. Filter with ?env=production|staging; sort with
// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
const ENVIRONMENTS = ['production', 'staging'];
const DEFAULT_DIR = { startedAt: 'desc', service: 'asc' };
const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
  const sort = query.sort in DEFAULT_DIR ? query.sort : 'startedAt';
  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[sort];

  const rows = env ? snapshot.deploys.filter((d) => d.environment === env) : snapshot.deploys;

  const filter = filterBar({
    action: '/deploys',
    fields: [
      selectField({
        name: 'env',
        label: 'Environment',
        options: [{ value: '', label: 'All environments' }, ...ENVIRONMENTS.map((e) => ({ value: e, label: e }))],
        value: env,
      }),
    ],
    keep: { sort, dir },
  });

  const table = dataTable({
    columns: [
      { key: 'service', label: 'Service', sortable: true },
      { key: 'version', label: 'Version' },
      { key: 'environment', label: 'Environment' },
      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
      { key: 'startedAt', label: 'Started', sortable: true },
      { key: 'duration', label: 'Duration', render: formatDuration },
      { key: 'author', label: 'Author' },
    ],
    rows,
    sort: { key: sort, dir },
    sortHref: (key, nextDir) => `/deploys?${new URLSearchParams({ ...(env && { env }), sort: key, dir: nextDir })}`,
    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filter}
${table}`;
}

// finishedAt minus startedAt as "4m 12s"; "running" while in progress.
export function formatDuration(deploy) {
  if (deploy.status === 'in-progress' || !deploy.finishedAt) return 'running';
  const seconds = Math.max(0, Math.round((Date.parse(deploy.finishedAt) - Date.parse(deploy.startedAt)) / 1000));
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}
```

`formatDuration` returns plain text with no HTML characters, so it is safe as a `render` function.

- [ ] **Step 4: Run all tests.** `npm test`. Expected: all pass.

- [ ] **Step 5: Commit.**

```bash
git add src/pages/deploys.js test/pages/deploys.test.js
git commit -m "Add the Deploys page renderer"
```

### Task 3: Route `/deploys` and add the nav link

**Risk tier:** standard — wires the page into the server and the shared layout

**Depends on:** Task 2

**Files:**
- Modify: `src/server.js:7-17`
- Modify: `src/layout.js:3-6`
- Test: `test/server.test.js`

**Interfaces:**
- Consumes: `renderDeploys(snapshot, query)` from Task 2.

**Mirror:** `test/server.test.js:6-19`

- [ ] **Step 1: Write the failing tests.** Append to `test/server.test.js`:

```js
test('renders the deploys page with its nav link after Services', async () => {
  const res = await handle('/deploys?env=staging&sort=service&dir=asc');
  assert.equal(res.status, 200);
  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
  assert.match(res.body, /<td>search<\/td>/);
  assert.doesNotMatch(res.body, /<td>notifications<\/td>/);
});

test('answers 503 when the deploys snapshot cannot be read', async () => {
  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
  const res = await handle('/deploys', { dataDir });
  assert.equal(res.status, 503);
  assert.match(res.body, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot unavailable/);
});
```

- [ ] **Step 2: Run them.** `node --test test/server.test.js`. Expected: both new tests FAIL with a 404.

- [ ] **Step 3: Implement.** In `src/server.js`, add `import { renderDeploys } from './pages/deploys.js';` after the overview import, and add this entry to `ROUTES` after `/services`:

```js
  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
```

In `src/layout.js`, add this entry to `NAV` after Services:

```js
  { href: '/deploys', label: 'Deploys' },
```

- [ ] **Step 4: Run all tests.** `npm test`. Expected: all pass.

- [ ] **Step 5: Check it by hand.** Run `PORT=3123 npm start`, then `curl -s 'localhost:3123/deploys?sort=service&dir=desc'` and check the rows and the hidden `sort`/`dir` inputs. Stop the server.

- [ ] **Step 6: Commit.**

```bash
git add src/server.js src/layout.js test/server.test.js
git commit -m "Route /deploys and link it from the nav"
```
