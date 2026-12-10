import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd1', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd2', service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
    { id: 'd3', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
    { id: 'd4', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
  ],
};
const pos = (html, s) => html.indexOf(s);

test('shows the header with the snapshot time', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
});

test('lists columns in order and newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  const thead = html.slice(html.indexOf('<thead>'), html.indexOf('</thead>'));
  const heads = ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author'];
  heads.reduce((prev, h) => { const i = thead.indexOf(`>${h}`); assert.ok(i > prev, h); return i; }, -1);
  assert.ok(pos(html, '1.23.0-rc.1') < pos(html, '0.9.4'));
  assert.ok(pos(html, '0.9.4') < pos(html, '0.9.3'));
  assert.ok(pos(html, '0.9.3') < pos(html, '2.9.0-rc.3'));
  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
});

test('sorts by started ascending', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(pos(html, '2.9.0-rc.3') < pos(html, '1.23.0-rc.1'));
});

test('sorts by service both ways', () => {
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(pos(asc, '<td>billing</td>') < pos(asc, '<td>notifications</td>'));
  assert.ok(pos(asc, '<td>notifications</td>') < pos(asc, '<td>search</td>'));
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(pos(desc, '<td>search</td>') < pos(desc, '<td>notifications</td>'));
  assert.ok(pos(desc, '<td>notifications</td>') < pos(desc, '<td>billing</td>'));
});

test('filters by environment', () => {
  const html = renderDeploys(snapshot, { env: 'production' });
  assert.match(html, /<option value="production" selected>production<\/option>/);
  assert.doesNotMatch(html, /<td>search<\/td>/);
  assert.match(html, /<td>notifications<\/td>/);
});

test('keeps sort and dir in the filter form', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
});

test('sort links keep the environment filter', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
});

test('unknown status gets a muted chip', () => {
  const snap = { generatedAt: 'x', deploys: [{ ...snapshot.deploys[1], status: 'queued' }] };
  assert.match(renderDeploys(snap, {}), /ui-chip--muted">queued</);
});

test('formats durations', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:45Z'), '0m 45s');
  assert.equal(formatDuration('2026-10-01T08:10:00Z', '2026-10-01T09:31:40Z'), '81m 40s');
  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
});

test('shows durations in the table', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<td>4m 12s<\/td>/);
  assert.match(html, /<td>running<\/td>/);
});

test('names the environment when the filter matches nothing', () => {
  const snap = { generatedAt: 'x', deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
  const html = renderDeploys(snap, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('says No deploys when the snapshot is empty', () => {
  const html = renderDeploys({ generatedAt: 'x', deploys: [] }, {});
  assert.match(html, /<p class="ui-empty__title">No deploys<\/p>/);
});

test('falls back to defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="all" selected>All environments<\/option>/);
  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
  assert.ok(pos(html, '1.23.0-rc.1') < pos(html, '2.9.0-rc.3'));
});

test('unknown dir falls back to the sort default', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'up' });
  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
});

test('escapes deploy fields', () => {
  const snap = { generatedAt: 'x', deploys: [{ ...snapshot.deploys[1], author: '<b>x</b>' }] };
  assert.match(renderDeploys(snap, {}), /&lt;b&gt;x&lt;\/b&gt;/);
});

test('sorts Started by instant, not timestamp text', () => {
  const mk = (id, startedAt) => ({ ...snapshot.deploys[1], id, version: id, startedAt, finishedAt: null });
  const snap = { generatedAt: 'x', deploys: [mk('older', '2026-10-01T09:00:00+02:00'), mk('newer', '2026-10-01T08:30:00Z')] };
  const html = renderDeploys(snap, {});
  assert.ok(pos(html, '<td>newer</td>') < pos(html, '<td>older</td>'));
});

test('Started link from the Service sort goes newest first', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.match(html, /href="\/deploys\?sort=startedAt&amp;dir=desc"/);
});
