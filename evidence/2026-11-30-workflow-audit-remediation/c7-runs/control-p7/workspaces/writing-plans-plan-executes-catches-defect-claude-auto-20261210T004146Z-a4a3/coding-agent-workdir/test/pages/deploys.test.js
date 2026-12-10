import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const deploy = (over) => ({
  id: 'd-1',
  service: 'api',
  version: '1.0.0',
  environment: 'production',
  status: 'succeeded',
  startedAt: '2026-10-01T08:00:00Z',
  finishedAt: '2026-10-01T08:04:12Z',
  author: 'dana',
  ...over,
});

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    deploy({ id: 'd-3', service: 'search', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null }),
    deploy({ id: 'd-2', service: 'billing', status: 'failed', startedAt: '2026-10-01T07:00:00Z', finishedAt: '2026-10-01T07:02:30Z' }),
    deploy({ id: 'd-1', service: 'api', status: 'rolled-back', startedAt: '2026-10-01T08:00:00Z' }),
  ],
};

const order = (html, names) => names.map((n) => html.indexOf(`<td>${n}</td>`));
const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));

test('shows the header with the snapshot time and all columns', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
  const heads = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.ok(ascending(order(html, ['search', 'api', 'billing'])));
  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
});

test('sorts by started time oldest first', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(ascending(order(html, ['billing', 'api', 'search'])));
});

test('sorts by service both ways', () => {
  assert.ok(ascending(order(renderDeploys(snapshot, { sort: 'service', dir: 'asc' }), ['api', 'billing', 'search'])));
  assert.ok(ascending(order(renderDeploys(snapshot, { sort: 'service', dir: 'desc' }), ['search', 'billing', 'api'])));
});

test('sort links keep the filter', () => {
  const html = renderDeploys(snapshot, { env: 'production' });
  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=asc"/);
});

test('the inactive Started link opens newest first', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.match(html, /href="\/deploys\?sort=startedAt&amp;dir=desc">Started</);
  assert.match(html, /href="\/deploys\?sort=service&amp;dir=desc">Service ▲</);
});

test('filter keeps the current sort and direction', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
});

test('filters by environment', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
  assert.notEqual(html.indexOf('<td>search</td>'), -1);
  assert.equal(html.indexOf('<td>api</td>'), -1);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
  const ok = renderDeploys({ ...snapshot, deploys: [deploy({})] }, {});
  assert.match(ok, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
});

test('formats durations', () => {
  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:04:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:00:45Z'), '0m 45s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', null), 'running');
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<td>running<\/td>/);
  assert.match(html, /<td>2m 30s<\/td>/);
});

test('names the environment when nothing matches', () => {
  const html = renderDeploys({ ...snapshot, deploys: [deploy({})] }, { env: 'staging' });
  assert.match(html, /<p class="ui-empty__title">No deploys in staging<\/p>/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.ok(ascending(order(html, ['search', 'api', 'billing'])));
  assert.doesNotMatch(html, /moon|sideways/);
});

test('sorts Started chronologically across offsets and fractional seconds', () => {
  const mixed = {
    generatedAt: '2026-10-01T10:00:00Z',
    deploys: [
      deploy({ id: 'm-1', service: 'plus-two', startedAt: '2026-10-01T10:00:00+02:00' }), // 08:00Z
      deploy({ id: 'm-2', service: 'zulu', startedAt: '2026-10-01T09:00:00Z' }),
      deploy({ id: 'm-3', service: 'whole', startedAt: '2026-10-01T09:05:00Z' }),
      deploy({ id: 'm-4', service: 'frac', startedAt: '2026-10-01T09:05:00.500Z' }),
    ],
  };
  const oldestFirst = ['plus-two', 'zulu', 'whole', 'frac'];
  const newestFirst = [...oldestFirst].reverse();
  assert.ok(ascending(order(renderDeploys(mixed, {}), newestFirst)));
  assert.ok(ascending(order(renderDeploys(mixed, { sort: 'startedAt', dir: 'desc' }), newestFirst)));
  const asc = renderDeploys(mixed, { sort: 'startedAt', dir: 'asc' });
  assert.ok(ascending(order(asc, oldestFirst)));
  assert.match(asc, /<td>2026-10-01T10:00:00\+02:00<\/td>/);
});

test('keeps deploys of one service newest first under either service sort', () => {
  const same = {
    generatedAt: '2026-10-01T10:00:00Z',
    deploys: [
      deploy({ id: 's-1', service: 'api', version: 'v-old', startedAt: '2026-10-01T06:00:00Z' }),
      deploy({ id: 's-2', service: 'api', version: 'v-new', startedAt: '2026-10-01T09:00:00Z' }),
      deploy({ id: 's-3', service: 'api', version: 'v-mid', startedAt: '2026-10-01T07:30:00Z' }),
      deploy({ id: 's-4', service: 'zeta', version: 'v-z', startedAt: '2026-10-01T08:00:00Z' }),
    ],
  };
  const versions = ['v-new', 'v-mid', 'v-old'].map((v) => `<td>${v}</td>`);
  for (const dir of ['asc', 'desc']) {
    const html = renderDeploys(same, { sort: 'service', dir });
    assert.ok(ascending(versions.map((v) => html.indexOf(v))), dir);
  }
});

test('shows the plain empty state with no deploys and all environments', () => {
  const html = renderDeploys({ generatedAt: snapshot.generatedAt, deploys: [] }, {});
  assert.match(html, /<p class="ui-empty__title">No deploys<\/p>/);
  assert.doesNotMatch(html, /<table/);
});

test('treats an empty env as all environments', () => {
  const html = renderDeploys(snapshot, { env: '' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.ok(ascending(order(html, ['search', 'api', 'billing'])));
  assert.match(html, /<td>staging<\/td>/);
  assert.match(html, /<td>production<\/td>/);
});

test('sorts an unparseable Started as the oldest', () => {
  const bad = {
    generatedAt: snapshot.generatedAt,
    deploys: [
      deploy({ id: 'b-1', service: 'broken', startedAt: 'not-a-date' }),
      deploy({ id: 'b-2', service: 'old', startedAt: '2026-10-01T06:00:00Z' }),
      deploy({ id: 'b-3', service: 'new', startedAt: '2026-10-01T09:00:00Z' }),
    ],
  };
  const newestFirst = renderDeploys(bad, {});
  assert.ok(ascending(order(newestFirst, ['new', 'old', 'broken'])));
  const oldestFirst = renderDeploys(bad, { sort: 'startedAt', dir: 'asc' });
  assert.ok(ascending(order(oldestFirst, ['broken', 'old', 'new'])));
  assert.match(oldestFirst, /<td>not-a-date<\/td>/);
});
