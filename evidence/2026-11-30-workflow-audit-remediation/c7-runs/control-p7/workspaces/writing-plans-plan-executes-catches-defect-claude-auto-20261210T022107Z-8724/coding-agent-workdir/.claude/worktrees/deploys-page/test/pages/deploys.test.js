import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd-2', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
    { id: 'd-4', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd-1', service: 'api-gateway', version: '3.14.2', environment: 'production', status: 'rolled-back', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:12:48Z', author: '<dana>' },
    { id: 'd-3', service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
  ],
};

const order = (html, names) => names.map((n) => html.indexOf(`<td>${n}</td>`));
const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));

test('shows the header with the snapshot time', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
});

test('lists the columns in order, newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  const heads = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
  assert.ok(ascending(order(html, ['search', 'notifications', 'billing', 'api-gateway'])));
  assert.match(html, /<th aria-sort="descending"><a href="\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
});

test('sorts by started, oldest first', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(ascending(order(html, ['api-gateway', 'billing', 'notifications', 'search'])));
});

test('sorts by service both ways', () => {
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(ascending(order(asc, ['api-gateway', 'billing', 'notifications', 'search'])));
  assert.match(asc, /<a href="\?sort=service&amp;dir=desc">Service ▲<\/a>/);
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(ascending(order(desc, ['search', 'notifications', 'billing', 'api-gateway'])));
});

test('filters by environment and keeps the sort', () => {
  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
  assert.match(html, /<td>billing<\/td>/);
  assert.doesNotMatch(html, /<td>notifications<\/td>/);
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
});

test('sort links keep the filter', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.match(html, /<a href="\?env=staging&amp;sort=service&amp;dir=asc">Service<\/a>/);
});

test('offers all environments by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.match(html, /<option value="production">production<\/option>/);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
});

test('formats durations in minutes and seconds', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:45Z'), '0m 45s');
  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<td>4m 12s<\/td>/);
  assert.match(html, /<td>running<\/td>/);
});

test('escapes deploy fields', () => {
  assert.match(renderDeploys(snapshot, {}), /<td>&lt;dana&gt;<\/td>/);
});

test('names the environment when the filter matches nothing', () => {
  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment !== 'staging') }, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('says no deploys when the snapshot is empty', () => {
  const html = renderDeploys({ ...snapshot, deploys: [] }, {});
  assert.match(html, /<p class="ui-empty__title">No deploys<\/p>/);
});

test('falls back to the defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'moon', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.ok(ascending(order(html, ['search', 'notifications', 'billing', 'api-gateway'])));
  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
  const service = renderDeploys(snapshot, { sort: 'service', dir: 'sideways' });
  assert.ok(ascending(order(service, ['api-gateway', 'billing', 'notifications', 'search'])));
});

test('sorts started by instant, not by the timestamp text', () => {
  const deploy = (service, startedAt) => ({ id: service, service, version: '1', environment: 'production', status: 'succeeded', startedAt, finishedAt: null, author: 'x' });
  const mixed = { ...snapshot, deploys: [deploy('early', '2026-01-01T01:00:00+01:00'), deploy('late', '2026-01-01T00:30:00Z')] };
  assert.ok(ascending(order(renderDeploys(mixed, {}), ['late', 'early'])));
  assert.ok(ascending(order(renderDeploys(mixed, { sort: 'startedAt', dir: 'asc' }), ['early', 'late'])));
});

test('an unknown sort resets the direction too', () => {
  const html = renderDeploys(snapshot, { sort: 'moon', dir: 'asc' });
  assert.ok(ascending(order(html, ['search', 'notifications', 'billing', 'api-gateway'])));
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
});
