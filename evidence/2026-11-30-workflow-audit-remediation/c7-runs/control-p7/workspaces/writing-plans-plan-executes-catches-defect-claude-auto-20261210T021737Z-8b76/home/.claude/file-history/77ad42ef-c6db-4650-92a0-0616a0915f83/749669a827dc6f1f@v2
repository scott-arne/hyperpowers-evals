import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const deploy = (o) => ({ version: '1.0.0', author: 'sam', finishedAt: null, ...o });
const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    deploy({ id: 'd3', service: 'search', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z' }),
    deploy({ id: 'd2', service: 'api', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z' }),
    deploy({ id: 'd1', service: 'billing', environment: 'production', status: 'failed', startedAt: '2026-09-30T10:30:00Z', finishedAt: '2026-09-30T10:33:02Z' }),
    deploy({ id: 'd0', service: 'api', environment: 'staging', status: 'succeeded', startedAt: '2026-09-29T11:40:00Z', finishedAt: '2026-09-29T11:44:12Z' }),
  ],
};
const order = (html, names) => names.map((n) => html.indexOf(`<td>${n}</td>`));
const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));
const startedOrder = (html) =>
  [...html.matchAll(/<td>(2026-[^<]+)<\/td>/g)].map((m) => m[1]);

test('renders the header, snapshot time and columns', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1>/);
  assert.match(html, /Snapshot 2026-10-01T09:30:00Z/);
  const heads = [...html.matchAll(/<th[^>]*>(?:<a[^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
});

test('lists newest first by default', () => {
  assert.deepEqual(startedOrder(renderDeploys(snapshot, {})), [
    '2026-10-01T09:05:00Z', '2026-10-01T08:10:00Z', '2026-09-30T10:30:00Z', '2026-09-29T11:40:00Z',
  ]);
});

test('sorts by started oldest first', () => {
  assert.deepEqual(startedOrder(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' })), [
    '2026-09-29T11:40:00Z', '2026-09-30T10:30:00Z', '2026-10-01T08:10:00Z', '2026-10-01T09:05:00Z',
  ]);
});

test('sorts by service both ways, newest first within a service', () => {
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(ascending(order(asc, ['api', 'billing', 'search'])));
  assert.deepEqual(startedOrder(asc).slice(0, 2), ['2026-10-01T08:10:00Z', '2026-09-29T11:40:00Z']);
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(ascending(order(desc, ['search', 'billing', 'api'])));
});

test('sort links keep the filter', () => {
  const html = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=desc">Service ▲/);
  assert.match(html, /href="\/deploys\?env=production&amp;sort=startedAt&amp;dir=asc">Started</);
});

test('filters by environment and keeps the sort in the filter form', () => {
  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'desc' });
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
  assert.match(html, /<option value="">All environments<\/option>/);
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
  assert.doesNotMatch(html, /<td>billing<\/td>/);
  assert.match(html, /<td>search<\/td>/);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('formats durations in minutes and seconds', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:09Z'), '0m 9s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T09:15:00Z'), '75m 0s');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', null), 'running');
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<td>21m 40s<\/td>/);
  assert.match(html, /<td>running<\/td>/);
});

test('names the environment when nothing matches', () => {
  const only = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
  const html = renderDeploys(only, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.equal(startedOrder(html)[0], '2026-10-01T09:05:00Z');
  assert.match(html, /<th aria-sort="descending"><a [^>]*>Started ▼/);
  assert.doesNotMatch(html, /name="sort" value="author"/);
});

test('an unknown sort ignores a valid dir and lists newest first', () => {
  for (const dir of ['asc', 'desc']) {
    const html = renderDeploys(snapshot, { sort: 'author', dir });
    assert.equal(startedOrder(html)[0], '2026-10-01T09:05:00Z');
    assert.match(html, /<input type="hidden" name="dir" value="desc">/);
  }
});

test('a known sort with an unknown dir takes that column default', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'sideways' });
  assert.ok(ascending(order(html, ['api', 'billing', 'search'])));
  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
  assert.match(html, /<th aria-sort="ascending"><a href="\/deploys\?sort=service&amp;dir=desc">Service ▲/);
});

test('escapes snapshot text', () => {
  const html = renderDeploys({ ...snapshot, deploys: [deploy({ ...snapshot.deploys[1], author: '<b>x</b>' })] }, {});
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
});
