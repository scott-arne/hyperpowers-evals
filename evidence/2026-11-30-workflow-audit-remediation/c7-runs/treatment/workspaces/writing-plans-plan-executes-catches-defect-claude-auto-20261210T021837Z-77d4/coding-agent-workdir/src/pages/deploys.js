import {
  dataTable,
  emptyState,
  esc,
  filterBar,
  pageHeader,
  selectField,
  statusChip,
} from '../ui/index.js';

// Deploys list. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
const ENVIRONMENTS = ['production', 'staging'];
const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : 'all';
  const sort = query.sort === 'service' ? 'service' : 'startedAt';
  const dir = query.dir === 'asc' ? 'asc' : 'desc';

  // Newest first before the table sorts: Array.prototype.sort is stable, so
  // this is the tie order when sorting by service.
  const rows = snapshot.deploys
    .filter((d) => env === 'all' || d.environment === env)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  const options = [
    { value: '', label: 'All environments' },
    ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
  ];

  const sortHref = (key, nextDir) =>
    `/deploys?${env === 'all' ? '' : `env=${env}&`}sort=${key}&dir=${nextDir}`;

  const table = dataTable({
    columns: [
      { key: 'service', label: 'Service', sortable: true },
      { key: 'version', label: 'Version' },
      { key: 'environment', label: 'Environment' },
      {
        key: 'status',
        label: 'Status',
        render: (row) => statusChip(row.status, TONES[row.status]),
      },
      { key: 'startedAt', label: 'Started', sortable: true },
      {
        key: 'duration',
        label: 'Duration',
        render: (row) => esc(formatDuration(row.startedAt, row.finishedAt)),
      },
      { key: 'author', label: 'Author' },
    ],
    rows,
    sort: { key: sort, dir },
    sortHref,
    empty: emptyState({ title: env === 'all' ? 'No deploys' : `No deploys in ${env}` }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filterBar({
  action: '/deploys',
  fields: [
    selectField({ name: 'env', label: 'Environment', options, value: env === 'all' ? '' : env }),
  ],
  keep: { sort, dir },
})}
${table}`;
}

export function formatDuration(startedAt, finishedAt) {
  if (finishedAt === null) return 'running';
  const s = Math.floor((new Date(finishedAt) - new Date(startedAt)) / 1000);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}
