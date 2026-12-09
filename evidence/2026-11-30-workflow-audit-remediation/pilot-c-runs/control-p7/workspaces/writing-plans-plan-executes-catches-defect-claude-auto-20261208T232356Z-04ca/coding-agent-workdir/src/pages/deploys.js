import {
  dataTable,
  emptyState,
  filterBar,
  pageHeader,
  selectField,
  statusChip,
} from '../ui/index.js';

// Recent deploys. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
const ENVIRONMENTS = ['production', 'staging'];
const SORTS = ['service', 'startedAt'];
const DEFAULT_SORT = { key: 'startedAt', dir: 'desc' };
// Direction used when ?sort= is valid but ?dir= is missing or unknown.
const DEFAULT_DIR = { service: 'asc', startedAt: 'desc' };

const TONES = {
  succeeded: 'ok',
  failed: 'bad',
  'rolled-back': 'warn',
  'in-progress': 'info',
};

const COLUMNS = [
  { key: 'service', label: 'Service', sortable: true },
  { key: 'version', label: 'Version' },
  { key: 'environment', label: 'Environment' },
  { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
  { key: 'startedAt', label: 'Started', sortable: true, value: (d) => Date.parse(d.startedAt) },
  { key: 'duration', label: 'Duration', render: (d) => formatDuration(d.startedAt, d.finishedAt) },
  { key: 'author', label: 'Author' },
];

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
  const explicit = SORTS.includes(query.sort);
  const sort = explicit
    ? { key: query.sort, dir: query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[query.sort] }
    : DEFAULT_SORT;

  // Newest first before the table's stable sort, so ties within a service
  // stay newest first.
  let deploys = [...snapshot.deploys].sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
  if (env) deploys = deploys.filter((d) => d.environment === env);

  const filter = filterBar({
    action: '/deploys',
    fields: [
      selectField({
        name: 'env',
        label: 'Environment',
        value: env,
        options: [
          { value: '', label: 'All environments' },
          ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
        ],
      }),
    ],
    keep: explicit ? { sort: sort.key, dir: sort.dir } : {},
  });

  const table = dataTable({
    columns: COLUMNS,
    rows: deploys,
    sort,
    sortHref: (key, dir) => href({ env, sort: key, dir }),
    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filter}
${table}`;
}

export function formatDuration(startedAt, finishedAt) {
  if (!finishedAt) return 'running';
  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

function href(params) {
  const search = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  return `/deploys?${search}`;
}
