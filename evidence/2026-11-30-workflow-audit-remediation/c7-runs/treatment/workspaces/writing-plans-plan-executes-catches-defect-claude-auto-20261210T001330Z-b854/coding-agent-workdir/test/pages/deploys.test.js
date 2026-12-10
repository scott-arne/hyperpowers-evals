import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
    { service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
    { service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
  ],
};

test('shows the header and snapshot time', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1>/);
  assert.match(html, /Snapshot 2026-10-01T09:30:00Z/);
});

test('has the seven columns in order', () => {
  const html = renderDeploys(snapshot, {});
  const labels = ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author'];
  const positions = labels.map((l) => html.indexOf(`${l}`, html.indexOf('<thead>')));
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
  assert.ok(positions.every((p) => p > 0));
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.ok(html.indexOf('<td>search</td>') < html.indexOf('<td>billing</td>'));
  assert.match(html, /aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼/);
});

test('sorts by started ascending', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(html.indexOf('<td>billing</td>') < html.indexOf('<td>search</td>'));
});

test('sorts by service both ways, newest first within a service', () => {
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(asc.indexOf('<td>billing</td>') < asc.indexOf('<td>notifications</td>'));
  assert.ok(asc.indexOf('<td>notifications</td>') < asc.indexOf('<td>search</td>'));
  assert.ok(asc.indexOf('<td>0.9.4</td>') < asc.indexOf('<td>0.9.3</td>'));
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(desc.indexOf('<td>search</td>') < desc.indexOf('<td>billing</td>'));
});

test('filters by environment and keeps the sort in the form', () => {
  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
  assert.doesNotMatch(html, /<td>notifications<\/td>/);
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
});

test('sort links keep the filter', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/);
});

test('offers all environments by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<option value="all" selected>All environments<\/option><option value="production">production<\/option><option value="staging">staging<\/option>/);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('shows an unknown status in a muted chip', () => {
  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], status: 'queued' }] }, {});
  assert.match(html, /ui-chip--muted">queued</);
});

test('formats durations', () => {
  assert.equal(formatDuration(snapshot.deploys[1]), '4m 12s');
  assert.equal(formatDuration(snapshot.deploys[2]), '21m 40s');
  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
  assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:30Z' }), '0m 30s');
  assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z' }), 'running');
  assert.match(renderDeploys(snapshot, {}), /<td>4m 12s<\/td>/);
});

test('names the environment when the filter matches nothing', () => {
  const only = { ...snapshot, deploys: [snapshot.deploys[1]] };
  const html = renderDeploys(only, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('says no deploys when the snapshot is empty', () => {
  const html = renderDeploys({ ...snapshot, deploys: [] }, {});
  assert.match(html, /No deploys</);
  assert.doesNotMatch(html, /No deploys in/);
});

test('falls back to defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'up' });
  assert.match(html, /<option value="all" selected>/);
  assert.ok(html.indexOf('<td>search</td>') < html.indexOf('<td>billing</td>'));
  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
});

test('escapes snapshot text', () => {
  const evil = { ...snapshot.deploys[1], service: '<b>x</b>', version: '<i>1</i>', author: '"a"' };
  const html = renderDeploys({ ...snapshot, deploys: [evil] }, {});
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(html, /&lt;i&gt;1&lt;\/i&gt;/);
  assert.match(html, /&quot;a&quot;/);
});
