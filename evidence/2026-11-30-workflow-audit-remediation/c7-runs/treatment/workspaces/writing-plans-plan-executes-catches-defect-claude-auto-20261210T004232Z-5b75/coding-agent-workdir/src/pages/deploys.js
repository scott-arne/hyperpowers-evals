import {
  dataTable,
  emptyState,
  esc,
  filterBar,
  pageHeader,
  selectField,
  statusChip,
} from '../ui/index.js';

const ENVIRONMENTS = ['production', 'staging'];
const SORT_KEYS = ['service', 'startedAt'];
const DIRS = ['asc', 'desc'];
const DEFAULT_DIR = { service: 'asc', startedAt: 'desc' };
const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

// Whole seconds as "4m 12s". Finished deploys without a usable finishedAt show a dash.
export function formatDuration(deploy) {
  if (deploy.status === 'in-progress') return 'running';
  const start = Date.parse(deploy.startedAt);
  const end = typeof deploy.finishedAt === 'string' ? Date.parse(deploy.finishedAt) : NaN;
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return '—';
  const s = Math.floor((end - start) / 1000);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

// Unknown values fall back to the defaults. Only values from the fixed lists
// above are ever used afterwards, so raw query text never reaches the HTML.
function normalize(query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
  const sortSet = SORT_KEYS.includes(query.sort);
  const dirSet = sortSet && DIRS.includes(query.dir);
  const sort = sortSet ? query.sort : 'startedAt';
  const dir = dirSet ? query.dir : DEFAULT_DIR[sort];
  return { env, sort, dir, sortSet, dirSet };
}

// Epoch millis; unparseable values count as the oldest possible instant.
function startedEpoch(deploy) {
  const t = Date.parse(deploy.startedAt);
  return Number.isNaN(t) ? -Infinity : t;
}

export function renderDeploys(snapshot, query) {
  const { env, sort, dir, sortSet, dirSet } = normalize(query ?? {});

  const rows = snapshot.deploys
    .filter((d) => !env || d.environment === env)
    .sort((a, b) => {
      const x = startedEpoch(a);
      const y = startedEpoch(b);
      return x === y ? 0 : y > x ? 1 : -1;
    });

  const columns = [
    { key: 'service', label: 'Service', sortable: true },
    { key: 'version', label: 'Version' },
    { key: 'environment', label: 'Environment' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => statusChip(row.status, TONES[row.status] ?? 'muted'),
    },
    { key: 'startedAt', label: 'Started', sortable: true, value: startedEpoch },
    { key: 'duration', label: 'Duration', render: (row) => esc(formatDuration(row)) },
    { key: 'author', label: 'Author' },
  ];

  // The active column keeps the table's flip; an inactive one starts at its own default.
  const sortHref = (key, flipped) => {
    const d = key === sort ? flipped : DEFAULT_DIR[key];
    const params = new URLSearchParams();
    if (env) params.set('env', env);
    params.set('sort', key);
    params.set('dir', d);
    return `?${params}`;
  };

  const bar = filterBar({
    action: '/deploys',
    fields: [
      selectField({
        name: 'env',
        label: 'Environment',
        options: [
          { value: '', label: 'All environments' },
          ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
        ],
        value: env,
      }),
    ],
    keep: { sort: sortSet ? sort : undefined, dir: dirSet ? dir : undefined },
  });

  const table = dataTable({
    columns,
    rows,
    sort: { key: sort, dir },
    sortHref,
    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${bar}
${table}`;
}
