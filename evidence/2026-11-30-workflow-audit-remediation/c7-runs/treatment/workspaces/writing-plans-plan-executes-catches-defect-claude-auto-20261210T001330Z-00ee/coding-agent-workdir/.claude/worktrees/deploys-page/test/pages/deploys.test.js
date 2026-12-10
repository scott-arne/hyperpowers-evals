import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd-4', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd-3', service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
    { id: 'd-2', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
    { id: 'd-1', service: 'billing', version: '2.8.0', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'lena' },
  ],
};

test('lists newest first by default with the snapshot time', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
  const order = ['in-progress<', 'succeeded<', 'rolled-back<', 'failed<'].map((s) => html.indexOf(s));
  assert.ok(order.every((i) => i > 0));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
  assert.match(html, /Service.*Version.*Environment.*Status.*Started.*Duration.*Author/s);
});

test('sorts by service both ways', () => {
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(asc.indexOf('<td>billing</td>') < asc.indexOf('<td>search</td>'));
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(desc.indexOf('<td>search</td>') < desc.indexOf('<td>billing</td>'));
});

test('sorts by started oldest first', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(html.indexOf('<td>billing</td>') < html.indexOf('<td>search</td>'));
});

test('keeps same-service deploys newest first under the service sort', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(html.indexOf('rolled-back') > html.indexOf('ui-chip--ok">succeeded'));
});

test('filters by environment and keeps the sort in the filter and sort links', () => {
  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
  assert.doesNotMatch(html, /<td>notifications<\/td>/);
  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
  assert.match(html, /href="\/deploys\?env=staging&amp;sort=startedAt&amp;dir=asc"/);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('shows an unknown status in a muted chip', () => {
  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], status: 'paused' }] }, {});
  assert.match(html, /ui-chip--muted">paused</);
});

test('formats durations', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:45Z'), '0m 45s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T09:12:03Z'), '72m 3s');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', null), 'running');
  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
});

test('names the environment when the filter matches nothing', () => {
  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') }, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('says No deploys for an empty snapshot under all environments', () => {
  const html = renderDeploys({ ...snapshot, deploys: [] }, {});
  assert.match(html, /<p class="ui-empty__title">No deploys<\/p>/);
});

test('falls back to defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.match(html, /<th aria-sort="descending">.*Started ▼/);
  assert.ok(html.indexOf('<td>search</td>') < html.indexOf('<td>billing</td>'));
});

test('defaults dir to desc when sorting by service with a missing or unknown dir', () => {
  for (const query of [{ sort: 'service' }, { sort: 'service', dir: 'sideways' }]) {
    const html = renderDeploys(snapshot, query);
    assert.match(html, /<th aria-sort="descending">.*Service ▼/);
    assert.ok(html.indexOf('<td>search</td>') < html.indexOf('<td>billing</td>'));
  }
});

test('escapes service and author text', () => {
  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], service: '<b>x</b>', author: 'a&b' }] }, {});
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(html, /a&amp;b/);
});
