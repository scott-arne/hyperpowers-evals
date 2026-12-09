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

test('does not treat inherited property names as known sorts', () => {
  const html = renderDeploys(snapshot, { sort: 'constructor' });
  assert.ok(ascending(order(html, ['search', 'api', 'billing', 'notifications'])));
  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
});

test('Started links to newest first from another sort, and toggles when active', () => {
  const other = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(other.includes('href="/deploys?sort=startedAt&amp;dir=desc"'));
  assert.ok(other.includes('href="/deploys?sort=service&amp;dir=desc"'));
  const def = renderDeploys(snapshot, {});
  assert.ok(def.includes('href="/deploys?sort=startedAt&amp;dir=asc"'));
  assert.ok(def.includes('href="/deploys?sort=service&amp;dir=asc"'));
});

test('a finished deploy without finishedAt has no duration', () => {
  assert.equal(formatDuration({ status: 'failed', startedAt: '2026-10-01T08:00:00Z', finishedAt: null }), '—');
  assert.equal(formatDuration({ status: 'in-progress', startedAt: '2026-10-01T08:00:00Z', finishedAt: null }), 'running');
});

test('an unparseable timestamp has no duration', () => {
  assert.equal(formatDuration({ status: 'succeeded', startedAt: 'garbage', finishedAt: '2026-10-01T08:00:00Z' }), '—');
});

test('sorts Started by instant across UTC offsets', () => {
  const deploys = [
    deploy({ service: 'early', environment: 'staging', status: 'succeeded', startedAt: '2026-10-01T09:30:00+02:00' }),
    deploy({ service: 'late', environment: 'staging', status: 'succeeded', startedAt: '2026-10-01T08:00:00Z' }),
  ];
  assert.ok(ascending(order(renderDeploys({ ...snapshot, deploys }, {}), ['late', 'early'])));
});

test('shows a plain empty state when there are no deploys', () => {
  const html = renderDeploys({ ...snapshot, deploys: [] }, {});
  assert.match(html, /No deploys/);
  assert.doesNotMatch(html, /No deploys in/);
  assert.doesNotMatch(html, /<table/);
});

test('renders an unknown status as a muted chip', () => {
  const html = renderDeploys({ ...snapshot, deploys: [deploy({ service: 'q', environment: 'staging', status: 'queued', startedAt: '2026-10-01T08:00:00Z' })] }, {});
  assert.match(html, /ui-chip--muted/);
});

test('dir alone sorts Started ascending', () => {
  const html = renderDeploys(snapshot, { dir: 'asc' });
  assert.ok(ascending(order(html, ['notifications', 'billing', 'api', 'search'])));
  assert.match(html, /aria-sort="ascending"/);
});

test('escapes snapshot text', () => {
  const html = renderDeploys({ ...snapshot, deploys: [deploy({ service: '<b>x</b>', environment: 'staging', status: 'succeeded', startedAt: '2026-10-01T08:00:00Z' })] }, {});
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
});
