import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd-1', service: 'billing', version: '2.9.0', environment: 'production', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
    { id: 'd-2', service: 'api', version: '3.14.2', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'dana' },
    { id: 'd-0', service: 'api', version: '3.14.1', environment: 'production', status: 'succeeded', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:09:12Z', author: 'dana' },
  ],
};

const order = (html) => [...html.matchAll(/<td>(\d[^<]*)<\/td>/g)].map((m) => m[1]);
// Versions are unique in the fixture, so their order is the row order.
const versions = (html) => order(html).filter((v) => /^\d+\.\d+\.\d+/.test(v));

test('shows the header with the snapshot time', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
});

test('lists the columns in order, newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  const heads = [...html.matchAll(/<th[^>]*>(?:<a[^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
  assert.deepEqual(versions(html), ['1.23.0-rc.1', '3.14.2', '2.9.0', '3.14.1']);
  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
});

test('sorts by service both ways, newest first within a service', () => {
  assert.deepEqual(versions(renderDeploys(snapshot, { sort: 'service', dir: 'asc' })), ['3.14.2', '3.14.1', '2.9.0', '1.23.0-rc.1']);
  assert.deepEqual(versions(renderDeploys(snapshot, { sort: 'service', dir: 'desc' })), ['1.23.0-rc.1', '2.9.0', '3.14.2', '3.14.1']);
});

test('sorts by started oldest first', () => {
  assert.deepEqual(versions(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' })), ['3.14.1', '2.9.0', '3.14.2', '1.23.0-rc.1']);
});

test('filters by environment and keeps the sort in the filter form', () => {
  const html = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
  assert.match(html, /<option value="production" selected>production<\/option>/);
  assert.doesNotMatch(html, /search/);
  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
});

test('sort links keep the filter', () => {
  const html = renderDeploys(snapshot, { env: 'production' });
  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=asc"/);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
});

test('formats the duration, or says running', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:45Z'), '0m 45s');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', null), 'running');
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<td>21m 40s<\/td>/);
  assert.match(html, /<td>running<\/td>/);
});

test('names the environment when the filter matches nothing', () => {
  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') }, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to the defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.deepEqual(versions(html), ['1.23.0-rc.1', '3.14.2', '2.9.0', '3.14.1']);
  assert.doesNotMatch(html, /moon|sideways/);
  assert.deepEqual(versions(renderDeploys(snapshot, { sort: 'service', dir: 'sideways' })), ['3.14.2', '3.14.1', '2.9.0', '1.23.0-rc.1']);
  assert.deepEqual(versions(renderDeploys(snapshot, { sort: 'startedAt' })), ['1.23.0-rc.1', '3.14.2', '2.9.0', '3.14.1']);
});

test('escapes snapshot text', () => {
  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[0], author: '<b>x</b>' }] }, {});
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
});
