import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { service: 'billing', version: '3.1.0', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
    { service: 'search', version: '2.0.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { service: 'notifications', version: '1.4.0', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'lee' },
    { service: 'notifications', version: '1.4.1', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'lee' },
  ],
};

test('renders header, snapshot time and columns in order', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
  assert.match(html, /Service.*Version.*Environment.*Status.*Started.*Duration.*Author/s);
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.ok(html.indexOf('09:05:00Z') < html.indexOf('08:50:00Z'));
  assert.ok(html.indexOf('08:50:00Z') < html.indexOf('08:10:00Z'));
  assert.ok(html.indexOf('08:10:00Z') < html.indexOf('06:45:00Z'));
  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
});

test('sorts by started oldest first', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(html.indexOf('06:45:00Z') < html.indexOf('09:05:00Z'));
});

test('sorts by service both ways', () => {
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(asc.indexOf('<td>billing</td>') < asc.indexOf('<td>search</td>'));
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(desc.indexOf('<td>search</td>') < desc.indexOf('<td>billing</td>'));
});

test('sorting by service keeps newest first within a service', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(html.indexOf('08:50:00Z') < html.indexOf('08:10:00Z'));
});

test('sorting by service descending keeps newest first within a service', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(html.indexOf('08:50:00Z') < html.indexOf('08:10:00Z'));
});

test('filters by environment and keeps the sort', () => {
  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
  assert.doesNotMatch(html, /<td>notifications<\/td>/);
  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
});

test('sort links keep the filter', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('shows an unknown status in a muted chip', () => {
  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[0], status: 'queued' }] }, {});
  assert.match(html, /ui-chip--muted">queued</);
});

test('formats durations in minutes and seconds', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:00:45Z'), '0m 45s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T09:15:03Z'), '75m 3s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', null), 'running');
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<td>4m 12s<\/td>/);
  assert.match(html, /<td>running<\/td>/);
});

test('says when no deploys match the filter', () => {
  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') }, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.match(html, /<td>notifications<\/td>/);
  assert.ok(html.indexOf('09:05:00Z') < html.indexOf('06:45:00Z'));
  assert.match(html, /name="sort" value="startedAt"><input type="hidden" name="dir" value="desc">/);
});

test('an unknown sort resets the direction too', () => {
  const html = renderDeploys(snapshot, { sort: 'author', dir: 'asc' });
  assert.ok(html.indexOf('09:05:00Z') < html.indexOf('06:45:00Z'));
  assert.match(html, /name="sort" value="startedAt"><input type="hidden" name="dir" value="desc">/);
});

test('a dir without a sort applies to the default sort', () => {
  const html = renderDeploys(snapshot, { dir: 'asc' });
  assert.ok(html.indexOf('06:45:00Z') < html.indexOf('09:05:00Z'));
  assert.match(html, /name="sort" value="startedAt"><input type="hidden" name="dir" value="asc">/);
});

test('shows a dash for an unusable duration', () => {
  assert.equal(formatDuration('2026-10-01T08:00:00Z', undefined), '\u2014');
  assert.equal(formatDuration('nope', '2026-10-01T08:00:00Z'), '\u2014');
  assert.equal(formatDuration('2026-10-01T08:01:30Z', '2026-10-01T08:00:00Z'), '\u2014');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', null), 'running');
});

test('an in-progress deploy shows running even with a finish time', () => {
  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], finishedAt: '2026-10-01T09:06:00Z' }] }, {});
  assert.match(html, /<td>running<\/td>/);
});

test('an unknown dir keeps a valid sort', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'up' });
  assert.ok(html.indexOf('<td>billing</td>') < html.indexOf('<td>search</td>'));
});

test('escapes snapshot text', () => {
  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], service: '<b>x</b>', author: 'a&b' }] }, {});
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(html, /a&amp;b/);
  assert.doesNotMatch(html, /<b>x<\/b>/);
});

test('renders deploys missing a start time without throwing', () => {
  const dated = snapshot.deploys.find((d) => d.service === 'search');
  const undated = { ...snapshot.deploys.find((d) => d.service === 'billing') };
  delete undated.startedAt;
  for (const deploys of [[dated, undated], [undated, dated]]) {
    let html;
    assert.doesNotThrow(() => { html = renderDeploys({ ...snapshot, deploys }, {}); });
    assert.ok(html.includes('<td>search</td>') && html.includes('<td>billing</td>'));
    assert.ok(html.indexOf('<td>search</td>') < html.indexOf('<td>billing</td>'));
  }
});
