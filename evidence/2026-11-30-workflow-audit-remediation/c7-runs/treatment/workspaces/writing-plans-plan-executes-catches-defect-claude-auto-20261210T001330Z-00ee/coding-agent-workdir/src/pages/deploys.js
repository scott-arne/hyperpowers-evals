import { dataTable, emptyState, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';

// Deploys list. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
const ENVIRONMENTS = ['production', 'staging'];
const SORTS = ['service', 'startedAt'];
const DIRS = ['asc', 'desc'];
const TONES = {
  succeeded: 'ok',
  failed: 'bad',
  'rolled-back': 'warn',
  'in-progress': 'info',
};

// "4m 12s"; minutes are not capped at 60. "running" while unfinished.
export function formatDuration(startedAt, finishedAt) {
  if (finishedAt === null || finishedAt === undefined) return 'running';
  const s = Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : 'all';
  const sort = SORTS.includes(query.sort) ? query.sort : 'startedAt';
  const dir = DIRS.includes(query.dir) ? query.dir : 'desc';

  let deploys = snapshot.deploys;
  if (env !== 'all') deploys = deploys.filter((d) => d.environment === env);
  // Newest first, so the table's stable sort keeps same-service deploys in that order.
  deploys = [...deploys].sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  const sortHref = (key, nextDir) => {
    const params = new URLSearchParams();
    if (env !== 'all') params.set('env', env);
    params.set('sort', key);
    params.set('dir', nextDir);
    return `/deploys?${params}`;
  };

  const options = [
    { value: '', label: 'All environments' },
    ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
  ];

  const table = dataTable({
    columns: [
      { key: 'service', label: 'Service', sortable: true },
      { key: 'version', label: 'Version' },
      { key: 'environment', label: 'Environment' },
      {
        key: 'status',
        label: 'Status',
        render: (d) => statusChip(d.status, TONES[d.status] ?? 'muted'),
      },
      { key: 'startedAt', label: 'Started', sortable: true },
      {
        key: 'duration',
        label: 'Duration',
        render: (d) => formatDuration(d.startedAt, d.finishedAt),
      },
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
  fields: [
    selectField({ name: 'env', label: 'Environment', options, value: env === 'all' ? '' : env }),
  ],
  keep: { sort, dir },
})}
${table}`;
}
