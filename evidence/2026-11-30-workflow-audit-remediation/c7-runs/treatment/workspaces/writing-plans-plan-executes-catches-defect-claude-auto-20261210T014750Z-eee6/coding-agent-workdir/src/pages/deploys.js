import {
  dataTable,
  emptyState,
  filterBar,
  pageHeader,
  selectField,
  statusChip,
} from '../ui/index.js';

// Deploys list. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
const ENVIRONMENTS = ['production', 'staging'];
const DEFAULT_DIR = { startedAt: 'desc', service: 'asc' };
const TONE = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : 'all';
  const sort = query.sort === 'service' ? 'service' : 'startedAt';
  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[sort];

  const deploys =
    env === 'all' ? snapshot.deploys : snapshot.deploys.filter((d) => d.environment === env);

  const options = [
    { value: 'all', label: 'All environments' },
    ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
  ];

  const sortHref = (key, nextDir) => {
    const params = new URLSearchParams();
    if (env !== 'all') params.set('env', env);
    params.set('sort', key);
    // dataTable links inactive columns asc; use the column's default instead.
    params.set('dir', key === sort ? nextDir : DEFAULT_DIR[key]);
    return `/deploys?${params}`;
  };

  const table = dataTable({
    columns: [
      { key: 'service', label: 'Service', sortable: true },
      { key: 'version', label: 'Version' },
      { key: 'environment', label: 'Environment' },
      { key: 'status', label: 'Status', render: (row) => statusChip(row.status, TONE[row.status] ?? 'muted') },
      { key: 'startedAt', label: 'Started', sortable: true, value: (row) => Date.parse(row.startedAt) },
      { key: 'duration', label: 'Duration', render: (row) => formatDuration(row.startedAt, row.finishedAt) },
      { key: 'author', label: 'Author' },
    ],
    rows: deploys,
    sort: { key: sort, dir },
    sortHref,
    empty: emptyState({ title: env === 'all' ? 'No deploys' : `No deploys in ${env}` }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filterBar({
  action: '/deploys',
  fields: [selectField({ name: 'env', label: 'Environment', options, value: env })],
  keep: { sort, dir },
})}
${table}`;
}

export function formatDuration(startedAt, finishedAt) {
  if (finishedAt === null) return 'running';
  const s = Math.round((new Date(finishedAt) - new Date(startedAt)) / 1000);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}
