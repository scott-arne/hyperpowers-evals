import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd-4', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd-3', service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
    { id: 'd-2', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
    { id: 'd-1', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
  ],
};

const order = (html, ...versions) => versions.map((v) => html.indexOf(`<td>${v}</td>`));
const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));

test('shows the header with the snapshot time and all columns', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
  const heads = [...html.matchAll(/<th[^>]*>(?:<a[^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.ok(ascending(order(html, '1.23.0-rc.1', '0.9.4', '0.9.3', '2.9.0-rc.3')));
  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a>/);
});

test('sorts by started, oldest first', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(ascending(order(html, '2.9.0-rc.3', '0.9.3', '0.9.4', '1.23.0-rc.1')));
});

test('sorts by service both ways', () => {
  const asc = renderDeploys(snapshot, { sort: 'service' });
  assert.ok(ascending(order(asc, '2.9.0-rc.3', '0.9.4', '1.23.0-rc.1')));
  assert.match(asc, /<th aria-sort="ascending"><a href="\/deploys\?sort=service&amp;dir=desc">Service ▲/);
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(ascending(order(desc, '1.23.0-rc.1', '0.9.4', '2.9.0-rc.3')));
});

test('filters by environment and keeps the filter in sort links', () => {
  const html = renderDeploys(snapshot, { env: 'production' });
  assert.match(html, /<option value="production" selected>production<\/option>/);
  assert.doesNotMatch(html, /<td>staging<\/td>/);
  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=asc"/);
});

test('keeps the current sort and direction in the filter form', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/);
  assert.match(html, /<option value="" selected>All environments<\/option>/);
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
  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<td>21m 40s<\/td>/);
  assert.match(html, /<td>running<\/td>/);
});

test('names the environment when the filter matches nothing', () => {
  const only = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
  const html = renderDeploys(only, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to the defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.ok(ascending(order(html, '1.23.0-rc.1', '0.9.4', '0.9.3', '2.9.0-rc.3')));
  assert.match(html, /<input type="hidden" name="sort" value="startedAt"><input type="hidden" name="dir" value="desc">/);
  const inherited = renderDeploys(snapshot, { sort: 'constructor' });
  assert.match(inherited, /<input type="hidden" name="sort" value="startedAt"><input type="hidden" name="dir" value="desc">/);
});

test('an unknown sort resets the direction too, so the page is newest first', () => {
  const html = renderDeploys(snapshot, { sort: 'author', dir: 'asc' });
  assert.ok(ascending(order(html, '1.23.0-rc.1', '0.9.4', '0.9.3', '2.9.0-rc.3')));
  assert.match(html, /<input type="hidden" name="sort" value="startedAt"><input type="hidden" name="dir" value="desc">/);
});

test('Started header from a Service sort links newest first', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.match(html, /<a href="\/deploys\?sort=startedAt&amp;dir=desc">Started<\/a>/);
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.match(asc, /<a href="\/deploys\?sort=startedAt&amp;dir=desc">Started<\/a>/);
});

test('sorts Started by instant, not by ISO text', () => {
  const mixed = {
    ...snapshot,
    deploys: [
      { ...snapshot.deploys[1], version: 'offset', startedAt: '2026-10-01T09:00:00+02:00', finishedAt: null },
      { ...snapshot.deploys[2], version: 'zulu', startedAt: '2026-10-01T08:30:00Z', finishedAt: null },
    ],
  };
  assert.ok(ascending(order(renderDeploys(mixed, {}), 'zulu', 'offset')));
});

test('escapes snapshot text', () => {
  const evil = { ...snapshot, deploys: [{ ...snapshot.deploys[1], author: '<b>x</b>' }] };
  assert.match(renderDeploys(evil, {}), /&lt;b&gt;x&lt;\/b&gt;/);
});
