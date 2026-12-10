import { dataTable, emptyState, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';

// Deploys list. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
const ENVIRONMENTS = ['production', 'staging'];
const SORTS = ['service', 'startedAt'];
const DIRS = ['asc', 'desc'];
const TONE = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : 'all';
  const sort = SORTS.includes(query.sort) ? query.sort : 'startedAt';
  const dir = DIRS.includes(query.dir) ? query.dir : 'desc';

  let deploys = snapshot.deploys ?? [];
  if (env !== 'all') deploys = deploys.filter((d) => d.environment === env);
  // Newest first, so rows that tie in the chosen sort stay newest first
  // (Array sort is stable).
  const rows = [...deploys].sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));

  const options = [
    { value: 'all', label: 'All environments' },
    ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
  ];
  const sortHref = (key, nextDir) =>
    `/deploys?${env === 'all' ? '' : `env=${encodeURIComponent(env)}&`}sort=${key}&dir=${nextDir}`;

  const columns = [
    { key: 'service', label: 'Service', sortable: true },
    { key: 'version', label: 'Version' },
    { key: 'environment', label: 'Environment' },
    { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONE[d.status] ?? 'muted') },
    { key: 'startedAt', label: 'Started', sortable: true, value: (d) => Date.parse(d.startedAt) },
    { key: 'duration', label: 'Duration', render: formatDuration },
    { key: 'author', label: 'Author' },
  ];

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filterBar({
  action: '/deploys',
  fields: [selectField({ name: 'env', label: 'Environment', options, value: env })],
  keep: { sort, dir },
})}
${dataTable({
  columns,
  rows,
  sort: { key: sort, dir },
  sortHref,
  empty: emptyState({ title: env === 'all' ? 'No deploys' : `No deploys in ${env}` }),
})}`;
}

export function formatDuration({ status, startedAt, finishedAt }) {
  if (status === 'in-progress' || finishedAt == null) return 'running';
  const s = Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}
