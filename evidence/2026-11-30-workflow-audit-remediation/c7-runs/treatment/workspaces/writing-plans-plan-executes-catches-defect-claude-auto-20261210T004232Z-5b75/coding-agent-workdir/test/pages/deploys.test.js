import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderDeploys, formatDuration } from '../../src/pages/deploys.js';

const d4 = { id: 'd4', service: 'search', version: '1.0', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' };
const d3 = { id: 'd3', service: 'api', version: '2.0', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' };
const d2 = { id: 'd2', service: 'billing', version: '3.0', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' };
const d1 = { id: 'd1', service: 'api', version: '1.9', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' };
const snapshot = { generatedAt: '2026-10-01T09:30:00Z', deploys: [d4, d3, d2, d1] };

const versions = (html) => [...html.matchAll(/<td>(\d\.\d)<\/td>/g)].map((m) => m[1]);

test('header shows the title and snapshot time', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1>/);
  assert.match(html, /Snapshot 2026-10-01T09:30:00Z/);
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.deepEqual(versions(html), ['1.0', '2.0', '3.0', '1.9']);
  assert.match(html, /<th aria-sort="descending"><a href="[^"]*">Started/);
});

test('renders the columns in order', () => {
  const html = renderDeploys(snapshot, {});
  const labels = [...html.matchAll(/<th[^>]*>(?:<a[^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(labels, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
});

test('sorts by service both ways', () => {
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(asc.indexOf('<td>api</td>') < asc.indexOf('<td>billing</td>'));
  assert.ok(asc.indexOf('<td>billing</td>') < asc.indexOf('<td>search</td>'));
  assert.deepEqual(versions(asc), ['2.0', '1.9', '3.0', '1.0']);
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(desc.indexOf('<td>search</td>') < desc.indexOf('<td>billing</td>'));
  assert.ok(desc.indexOf('<td>billing</td>') < desc.indexOf('<td>api</td>'));
});

test('sorts by started ascending', () => {
  const v = versions(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' }));
  assert.equal(v[0], '1.9');
  assert.equal(v[v.length - 1], '1.0');
});

test('colors status chips', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('formats durations', () => {
  assert.equal(formatDuration(d3), '4m 12s');
  assert.equal(formatDuration(d4), 'running');
  assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:45Z' }), '0m 45s');
  assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T09:15:00Z' }), '75m 0s');
  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
});

test('shows a dash for a bad finishedAt', () => {
  const startedAt = '2026-10-01T08:00:00Z';
  assert.equal(formatDuration({ status: 'failed', startedAt, finishedAt: null }), '—');
  assert.equal(formatDuration({ status: 'failed', startedAt, finishedAt: 'garbage' }), '—');
  assert.equal(formatDuration({ status: 'failed', startedAt, finishedAt: '2026-10-01T07:59:00Z' }), '—');
});

test('filters by environment and keeps the sort', () => {
  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'desc' });
  assert.doesNotMatch(html, /<td>billing<\/td>/);
  assert.match(html, /<option value="staging" selected>/);
  assert.match(html, /name="sort" value="service"/);
  assert.match(html, /name="dir" value="desc"/);
});

test('sort links keep the filter', () => {
  assert.match(renderDeploys(snapshot, { env: 'staging' }), /href="\?env=staging&amp;sort=service&amp;dir=asc"/);
  assert.match(renderDeploys(snapshot, {}), /href="\?sort=service&amp;dir=asc"/);
});

test('says no deploys in the chosen environment', () => {
  const html = renderDeploys({ generatedAt: snapshot.generatedAt, deploys: [d4, d1] }, { env: 'production' });
  assert.match(html, /No deploys in production/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'up' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.match(html, /<th aria-sort="descending"><a[^>]*>Started/);
  assert.doesNotMatch(html, /moon/);
  assert.doesNotMatch(html, /author"/);
  assert.doesNotMatch(html, /up"/);
  const html2 = renderDeploys(snapshot, { sort: 'service', dir: 'sideways' });
  assert.match(html2, /<th aria-sort="ascending"><a[^>]*>Service/);
});

test('escapes snapshot text', () => {
  const evil = { ...d1, service: '<b>x</b>', version: '<i>', author: '"q"' };
  const html = renderDeploys({ generatedAt: snapshot.generatedAt, deploys: [evil] }, {});
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(html, /&lt;i&gt;/);
  assert.match(html, /&quot;q&quot;/);
  assert.ok(!html.includes('<b>x'));
  assert.ok(!html.includes('<i>'));
});

test('says no deploys when the snapshot is empty', () => {
  const html = renderDeploys({ generatedAt: '2026-10-01T09:30:00Z', deploys: [] }, {});
  assert.match(html, /<p class="ui-empty__title">No deploys<\/p>/);
});

test('unknown status gets a muted chip', () => {
  const html = renderDeploys({ generatedAt: snapshot.generatedAt, deploys: [{ ...d1, status: 'paused' }] }, {});
  assert.match(html, /ui-chip--muted">paused</);
});

test('invalid sort resets to the full default even with a valid dir', () => {
  for (const q of [{ sort: 'author', dir: 'asc' }, { dir: 'asc' }]) {
    const html = renderDeploys(snapshot, q);
    assert.match(html, /<th aria-sort="descending"><a href="[^"]*">Started/);
    assert.deepEqual(versions(html), ['1.0', '2.0', '3.0', '1.9']);
    assert.doesNotMatch(html, /name="dir"/);
    assert.doesNotMatch(html, /name="sort"/);
  }
});

test('valid sort with invalid dir uses that key default and keeps no dir', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'sideways' });
  assert.match(html, /<th aria-sort="ascending"><a href="[^"]*">Service/);
  assert.match(html, /name="sort"/);
  assert.doesNotMatch(html, /name="dir"/);
});

test('sorts Started by instant, not by text', () => {
  const A = { ...d1, id: 'a', version: '7.0', startedAt: '2026-10-01T09:00:00+02:00' };
  const B = { ...d1, id: 'b', version: '8.0', startedAt: '2026-10-01T08:00:00Z' };
  const snap = { generatedAt: snapshot.generatedAt, deploys: [A, B] };
  assert.deepEqual(versions(renderDeploys(snap, {})), ['8.0', '7.0']);
  assert.deepEqual(versions(renderDeploys(snap, { sort: 'startedAt', dir: 'asc' })), ['7.0', '8.0']);
  assert.match(renderDeploys(snap, {}), /<td>2026-10-01T09:00:00\+02:00<\/td>/);
});

test('unparseable startedAt does not crash and sorts as oldest', () => {
  const bad = { ...d1, id: 'x', version: '9.0', startedAt: 'garbage' };
  const snap = { generatedAt: snapshot.generatedAt, deploys: [bad, d3] };
  assert.deepEqual(versions(renderDeploys(snap, {})), ['2.0', '9.0']);
});

test('inactive Started header links to its newest-first default', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.match(html, /<a href="\?sort=startedAt&amp;dir=desc">Started/);
});

test('inactive Started header keeps env and uses desc even when Service is desc', () => {
  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'desc' });
  assert.match(html, /<a href="\?env=staging&amp;sort=startedAt&amp;dir=desc">Started/);
});

test('default view: Service links asc, active Started flips to asc', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<a href="\?sort=service&amp;dir=asc">Service/);
  assert.match(html, /<a href="\?sort=startedAt&amp;dir=asc">Started/);
});
