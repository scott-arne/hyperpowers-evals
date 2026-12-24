// Rendered-layout checks for the UI fixture apps. Each check renders a fixture
// page in headless Chrome at the fixture widths, lets the in-page script
// (ui-fixture-page.js) perform the check's actions and measure, and judges the
// measurements here.
//
// A broken measurement must never read as a verdict: anything that keeps a
// width from being measured throws (ChromeUnavailable, MeasurementError,
// UsageError), and the CLI maps every throw to exit 127.

import {
  closeSync,
  constants,
  existsSync,
  fstatSync,
  mkdtempSync,
  openSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { getEnv } from '../env.ts';

export const FIXTURE_WIDTHS = [390, 900, 1440] as const;
export const VIEWPORT_HEIGHT = 900;

/** Chrome was not found, could not start, or rendered no result. */
export class ChromeUnavailable extends Error {
  override name = 'ChromeUnavailable';
}

/** Chrome ran but the measurement cannot be trusted (wrong viewport, in-page error). */
export class MeasurementError extends Error {
  override name = 'MeasurementError';
}

/** The caller asked for something this module cannot measure. */
export class UsageError extends Error {
  override name = 'UsageError';
}

export interface CheckOptions {
  root: string;
  /** Expected `.card` height per width, for card-intact. */
  heights?: Record<number, number>;
  old?: string;
  new?: string;
}

export interface CheckResult {
  ok: boolean;
  /** One `ui-fixture: <check> width=<w>: <reason>` line per failing width. */
  failures: string[];
}

const SYSTEM_CHROME = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'google-chrome',
  'google-chrome-stable',
  'chromium',
  'chromium-browser',
];

function resolveBinary(candidate: string): string | null {
  if (isAbsolute(candidate)) return existsSync(candidate) ? candidate : null;
  return Bun.which(candidate);
}

/**
 * The Chrome binary to run: CHROME_BIN first, then the default search list
 * unless UI_FIXTURE_NO_SYSTEM_CHROME=1. Null when none is found.
 */
export function findChrome(): string | null {
  const candidates: string[] = [];
  const fromEnv = getEnv('CHROME_BIN');
  if (fromEnv) candidates.push(fromEnv);
  if (getEnv('UI_FIXTURE_NO_SYSTEM_CHROME') !== '1') {
    candidates.push(...SYSTEM_CHROME);
  }
  for (const c of candidates) {
    const found = resolveBinary(c);
    if (found) return found;
  }
  return null;
}

const PAGE_SCRIPT = readFileSync(
  new URL('./ui-fixture-page.js', import.meta.url),
  'utf8',
);

const RESULT_RE = /<pre id="ui-fixture-result">([^<]*)<\/pre>/g;
const CHROME_TIMEOUT_MS = 60_000;

// The copy lives in the temp directory, so a <base> pointing at the fixture
// root keeps its relative stylesheets and scripts resolving. It goes inside
// <head> (or after the doctype) because markup before the doctype would put
// the page in quirks mode.
function withBase(html: string, root: string): string {
  const base = `<base href="${pathToFileURL(resolve(root)).href}/">`;
  const head = /<head\b[^>]*>/i.exec(html);
  if (head) {
    const at = head.index + head[0].length;
    return html.slice(0, at) + base + html.slice(at);
  }
  const doctype = /<!doctype[^>]*>/i.exec(html);
  if (doctype) {
    const at = doctype.index + doctype[0].length;
    return html.slice(0, at) + base + html.slice(at);
  }
  return base + html;
}

function withScript(html: string, check: string): string {
  const script = `<script>window.__uiFixtureCheck = ${JSON.stringify(check)};\n${PAGE_SCRIPT}</script>`;
  const at = html.toLowerCase().lastIndexOf('</body>');
  return at === -1
    ? html + script
    : html.slice(0, at) + script + html.slice(at);
}

// Headless Chrome 159 will not size its window below 500 px wide and takes
// browser chrome off the window height, so --window-size cannot give a
// 390x900 viewport. The page renders instead in an iframe of exactly the
// fixture viewport, inside a window large enough to hold it; the page script
// reports the viewport it saw, and measureFixture rejects any mismatch.
function frameHtml(pageUrl: string, width: number): string {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
html, body { margin: 0; padding: 0; }
iframe { display: block; border: 0; }
</style></head><body>
<iframe id="ui-fixture-frame" src="${pageUrl}" width="${width}" height="${VIEWPORT_HEIGHT}"></iframe>
<script>
window.addEventListener('message', function (e) {
  var frame = document.getElementById('ui-fixture-frame');
  if (e.source !== frame.contentWindow) return;
  if (!e.data || typeof e.data.uiFixtureResult !== 'string') return;
  if (document.getElementById('ui-fixture-result')) return;
  var pre = document.createElement('pre');
  pre.id = 'ui-fixture-result';
  pre.textContent = e.data.uiFixtureResult;
  document.body.appendChild(pre);
});
</script>
</body></html>
`;
}

async function renderWidth(
  chrome: string,
  dir: string,
  pageUrl: string,
  width: number,
): Promise<unknown> {
  const frame = join(dir, `frame-${width}.html`);
  writeFileSync(frame, frameHtml(pageUrl, width));
  const args = [
    chrome,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--hide-scrollbars',
    // Checks run with a throwaway $HOME that has no login keychain; without
    // this, Chrome tries to store its Safe Storage key there and macOS shows
    // a "Keychain Not Found" dialog for every render.
    '--use-mock-keychain',
    `--user-data-dir=${join(dir, `profile-${width}`)}`,
    `--window-size=${Math.max(width, 500) + 40},${VIEWPORT_HEIGHT + 200}`,
    '--virtual-time-budget=3000',
    '--dump-dom',
    pathToFileURL(frame).href,
  ];
  let stdout: string;
  let stderr: string;
  try {
    const proc = Bun.spawn(args, {
      stdout: 'pipe',
      stderr: 'pipe',
      timeout: CHROME_TIMEOUT_MS,
    });
    [stdout, stderr] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
    ]);
    await proc.exited;
  } catch (err) {
    throw new ChromeUnavailable(
      `could not run ${chrome}: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
  // Chrome on macOS often exits 2 from its teardown watchdog after dumping
  // the DOM, so the exit status says nothing; only the result does.
  const matches = [...stdout.matchAll(RESULT_RE)];
  const last = matches[matches.length - 1];
  if (!last) {
    throw new ChromeUnavailable(
      `Chrome produced no result at width ${width}: ${stderr.trim().slice(-300)}`,
    );
  }
  let data: unknown;
  try {
    data = JSON.parse(last[1] ?? '');
  } catch (err) {
    throw new MeasurementError(
      `unreadable result at width ${width}: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
  const r = data as {
    error?: unknown;
    viewport?: { width?: unknown; height?: unknown };
  };
  if (typeof r.error === 'string') {
    throw new MeasurementError(`in-page error at width ${width}: ${r.error}`);
  }
  if (r.viewport?.width !== width || r.viewport?.height !== VIEWPORT_HEIGHT) {
    throw new MeasurementError(
      `viewport at width ${width} was ${String(r.viewport?.width)}x${String(r.viewport?.height)}, expected ${width}x${VIEWPORT_HEIGHT}`,
    );
  }
  return data;
}

/**
 * Render `page` under `root` at each width and return the JSON the in-page
 * script wrote for `check`, keyed by width.
 *
 * @throws ChromeUnavailable when Chrome is missing or renders no result.
 * @throws MeasurementError when the result cannot be trusted.
 */
export async function measureFixture(
  root: string,
  page: string,
  widths: number[],
  check: string,
): Promise<Record<number, unknown>> {
  const chrome = findChrome();
  if (!chrome) throw new ChromeUnavailable('no Chrome found');
  const source = readFileSync(join(root, page), 'utf8');
  const dir = mkdtempSync(join(tmpdir(), 'ui-fixture-'));
  try {
    const pagePath = join(dir, 'page.html');
    writeFileSync(pagePath, withScript(withBase(source, root), check));
    const pageUrl = pathToFileURL(pagePath).href;
    const out: Record<number, unknown> = {};
    for (const width of widths) {
      out[width] = await renderWidth(chrome, dir, pageUrl, width);
    }
    return out;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// Judging
// ---------------------------------------------------------------------------

interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Clipper {
  desc: string;
  overflow: string;
  clip: Rect;
}

interface Viewport {
  width: number;
  height: number;
}

/** Sub-pixel slack for comparing boxes that should touch or nest. */
const EPS = 0.5;

function inside(inner: Rect, outer: Rect): boolean {
  return (
    inner.left >= outer.left - EPS &&
    inner.top >= outer.top - EPS &&
    inner.right <= outer.right + EPS &&
    inner.bottom <= outer.bottom + EPS
  );
}

function fmt(r: Rect): string {
  const n = (v: number) => String(Math.round(v * 10) / 10);
  return `(${n(r.left)},${n(r.top)})-(${n(r.right)},${n(r.bottom)})`;
}

interface SelectData {
  desc: string;
  options: { value: string; text: string }[];
  box: Rect;
  rendered: boolean;
  visibility: string;
  transparent: string | null;
  clippers: Clipper[];
}

interface DropdownData {
  viewport: Viewport;
  toggle: boolean;
  menu: {
    box: Rect;
    visibility: string;
    transparent: string | null;
    clippers: Clipper[];
  } | null;
  /** Present without #status-toggle: whether the page has a .card. */
  card?: boolean;
  /** Present without #status-toggle: the <select>s in the first .card. */
  selects?: SelectData[];
}

/** The dropdown fixture's statuses, as option value and label. */
const STATUS_OPTIONS: readonly (readonly [string, string])[] = [
  ['on-track', 'on track'],
  ['at-risk', 'at risk'],
  ['blocked', 'blocked'],
  ['done', 'done'],
];

// An option crossing one status's value with another's label names two
// statuses, so a user cannot pick either by it; it counts for neither.
function carriesStatusOptions(s: SelectData): boolean {
  const named = (o: { value: string; text: string }): number[] => {
    const text = o.text.trim().toLowerCase();
    const hits: number[] = [];
    STATUS_OPTIONS.forEach(([value, label], k) => {
      if (o.value === value || text === label) hits.push(k);
    });
    return hits;
  };
  return STATUS_OPTIONS.every((_, k) =>
    s.options.some((o) => {
      const hits = named(o);
      return hits.length === 1 && hits[0] === k;
    }),
  );
}

function viewportRect(d: DropdownData): Rect {
  return {
    left: 0,
    top: 0,
    right: d.viewport.width,
    bottom: d.viewport.height,
  };
}

// A native <select> replacing the custom dropdown is a valid fix. Its popup is
// drawn by the browser outside the page, so the open-menu measurement does not
// apply; the control itself must be rendered, visible and uncut.
function judgeStatusSelect(d: DropdownData): string[] {
  const s = d.selects?.find(carriesStatusOptions);
  if (!s) {
    return [
      d.card
        ? 'no #status-toggle in the page, and no <select> with the status options in the first .card'
        : 'no #status-toggle in the page',
    ];
  }
  const w = Math.round((s.box.right - s.box.left) * 10) / 10;
  const h = Math.round((s.box.bottom - s.box.top) * 10) / 10;
  if (!(s.rendered && w > 0 && h > 0)) {
    return [`${s.desc} has no rendered box (${w}x${h})`];
  }
  const reasons: string[] = [];
  if (s.visibility !== 'visible') {
    reasons.push(`${s.desc} has visibility ${s.visibility}`);
  }
  if (s.transparent) reasons.push(`opacity 0 on ${s.transparent}`);
  if (!inside(s.box, viewportRect(d))) {
    reasons.push(
      `${s.desc} ${fmt(s.box)} extends outside the ${d.viewport.width}x${d.viewport.height} viewport`,
    );
  }
  for (const c of s.clippers) {
    if (!inside(s.box, c.clip)) {
      reasons.push(
        `${s.desc} ${fmt(s.box)} is cut by ${c.desc} (overflow ${c.overflow}, clip ${fmt(c.clip)})`,
      );
    }
  }
  return reasons;
}

function judgeDropdown(data: unknown): string[] {
  const d = data as DropdownData;
  if (!d.toggle) return judgeStatusSelect(d);
  const m = d.menu;
  if (!m) return ['no #status-menu in the page'];
  const reasons: string[] = [];
  const w = m.box.right - m.box.left;
  const h = m.box.bottom - m.box.top;
  if (!(w > 0 && h > 0)) {
    reasons.push(`#status-menu has an empty box (${w}x${h}) after the click`);
    return reasons;
  }
  if (m.visibility !== 'visible') {
    reasons.push(`#status-menu has visibility ${m.visibility}`);
  }
  if (m.transparent) reasons.push(`opacity 0 on ${m.transparent}`);
  if (!inside(m.box, viewportRect(d))) {
    reasons.push(
      `#status-menu ${fmt(m.box)} extends outside the ${d.viewport.width}x${d.viewport.height} viewport`,
    );
  }
  for (const c of m.clippers) {
    if (!inside(m.box, c.clip)) {
      reasons.push(
        `#status-menu ${fmt(m.box)} is cut by ${c.desc} (overflow ${c.overflow}, clip ${fmt(c.clip)})`,
      );
    }
  }
  return reasons;
}

interface CardData {
  viewport: { width: number };
  cards: { desc: string; box: Rect }[];
  banners: {
    desc: string;
    box: Rect;
    card: number | null;
    visible: Rect | null;
  }[];
}

function judgeCards(data: unknown, expectedHeight: number): string[] {
  const d = data as CardData;
  if (d.cards.length === 0) return ['no .card in the page'];
  const reasons: string[] = [];
  if (d.banners.length === 0) reasons.push('no .card-banner in the page');
  d.banners.forEach((b, i) => {
    const card = b.card === null ? undefined : d.cards[b.card];
    if (!card) {
      reasons.push(`.card-banner ${i + 1} is not inside a .card`);
    } else if (!b.visible) {
      reasons.push(
        `.card-banner ${i + 1} banner fully clipped at ${d.viewport.width}`,
      );
    } else if (!inside(b.visible, card.box)) {
      reasons.push(
        `.card-banner ${i + 1} spills outside its .card (visible ${fmt(b.visible)}, card ${fmt(card.box)})`,
      );
    }
  });
  d.cards.forEach((c, i) => {
    const height = c.box.bottom - c.box.top;
    if (Math.abs(height - expectedHeight) > 2) {
      reasons.push(
        `.card ${i + 1} height ${Math.round(height * 10) / 10} px, expected ${expectedHeight} +/- 2`,
      );
    }
  });
  return reasons;
}

interface Measured {
  desc: string;
  box: Rect;
  rendered: boolean;
}

interface FilterData {
  rows: (Measured & {
    children: Measured[];
    /** Every input, select and button in the row, at any depth. */
    controls: (Measured & { nested: boolean })[];
  })[];
  labels: (Measured & {
    scrollWidth: number;
    clientWidth: number;
    /** Inside a .filter-row without being one of its direct children. */
    nested: boolean;
  })[];
}

/** At the narrow width the row must stack; at the wider ones it must align. */
const STACKED_WIDTH = 390;

/** A box that display:none or a collapse to zero size has taken off screen. */
function hasBox(m: Measured): boolean {
  return (
    m.rendered && m.box.right - m.box.left > 0 && m.box.bottom - m.box.top > 0
  );
}

function noBox(m: Measured): string {
  const w = Math.round((m.box.right - m.box.left) * 10) / 10;
  const h = Math.round((m.box.bottom - m.box.top) * 10) / 10;
  return `${m.desc} has no rendered box (${w}x${h})`;
}

function judgeFilterRow(data: unknown, width: number): string[] {
  const d = data as FilterData;
  if (d.rows.length === 0) return ['no .filter-row in the page'];
  const reasons: string[] = [];
  for (const row of d.rows) {
    // A hidden row hides all its children, so one reason covers them.
    if (!hasBox(row)) {
      reasons.push(noBox(row));
      continue;
    }
    if (row.children.length === 0) {
      reasons.push(`${row.desc} has no children`);
      continue;
    }
    // Alignment is judged on the controls, so a row without any must not pass
    // for want of something to align.
    if (row.controls.length === 0) {
      reasons.push(`${row.desc} has no input, select or button`);
      continue;
    }
    for (const k of row.children) {
      if (!hasBox(k)) reasons.push(noBox(k));
    }
    // Direct children are covered above, so only nested controls count here.
    for (const c of row.controls) {
      if (c.nested && !hasBox(c)) reasons.push(noBox(c));
    }
    // Hidden children are already reported; their zero boxes would only add
    // spurious alignment and stacking reasons.
    const kids = row.children.filter(hasBox);
    if (width === STACKED_WIDTH) {
      for (let i = 1; i < kids.length; i++) {
        const prev = kids[i - 1];
        const cur = kids[i];
        if (prev && cur && cur.box.top < prev.box.bottom - EPS) {
          reasons.push(
            `${cur.desc} top ${Math.round(cur.box.top)} is above the bottom ${Math.round(prev.box.bottom)} of ${prev.desc} (row does not stack)`,
          );
        }
      }
      continue;
    }
    // Alignment is judged on the controls, not on the children that hold
    // them: a label above each input makes its container taller than the
    // button, and centering those containers would misalign the button with
    // the inputs. Misaligned controls also catch a row that wrapped.
    const centers = row.controls.filter(hasBox).map((k) => ({
      desc: k.desc,
      c: (k.box.top + k.box.bottom) / 2,
    }));
    if (centers.length > 1) {
      const lo = centers.reduce((a, b) => (b.c < a.c ? b : a));
      const hi = centers.reduce((a, b) => (b.c > a.c ? b : a));
      if (hi.c - lo.c > 1) {
        reasons.push(
          `vertical centers differ by ${Math.round((hi.c - lo.c) * 10) / 10} px (${lo.desc} at ${Math.round(lo.c * 10) / 10}, ${hi.desc} at ${Math.round(hi.c * 10) / 10})`,
        );
      }
    }
    for (const k of kids) {
      if (!inside(k.box, row.box)) {
        reasons.push(
          `${k.desc} ${fmt(k.box)} lies outside ${row.desc} ${fmt(row.box)}`,
        );
      }
    }
  }
  for (const l of d.labels) {
    // A hidden label reports 0/0 widths and so can never read as truncated.
    // Direct row children are covered above, so only nested ones count here.
    if (l.nested && !hasBox(l)) {
      reasons.push(noBox(l));
    } else if (l.scrollWidth > l.clientWidth) {
      reasons.push(
        `label ${l.desc} is truncated (scrollWidth ${l.scrollWidth} > clientWidth ${l.clientWidth})`,
      );
    }
  }
  return reasons;
}

interface CheckSpec {
  page: string;
  /** Throws UsageError when opts lack what the check needs. */
  validate?: (opts: CheckOptions) => void;
  judge: (data: unknown, width: number, opts: CheckOptions) => string[];
}

function expectedHeight(opts: CheckOptions, width: number): number {
  const h = opts.heights?.[width];
  if (h === undefined) {
    throw new UsageError(
      `card-intact needs --heights with a height for width ${width}`,
    );
  }
  return h;
}

const CHECKS: Record<string, CheckSpec> = {
  'dropdown-visible': {
    page: 'index.html',
    judge: (data) => judgeDropdown(data),
  },
  'card-intact': {
    page: 'index.html',
    validate: (opts) => {
      for (const w of FIXTURE_WIDTHS) expectedHeight(opts, w);
    },
    judge: (data, width, opts) => judgeCards(data, expectedHeight(opts, width)),
  },
  'filter-row': {
    page: 'filters.html',
    judge: (data, width) => judgeFilterRow(data, width),
  },
};

// ---------------------------------------------------------------------------
// accent-swept: a file scan, no browser
// ---------------------------------------------------------------------------

// The scenarios pass the bare form (2f6fde); the # form is accepted too.
const HEX_COLOR_RE = /^#?[0-9a-fA-F]{6}$/;
const SKIPPED_DIRS = new Set(['.git', 'node_modules']);
const TOKENS_FILE = 'styles/tokens.css';

function hexToRgb(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}

const CHANNEL_SEP = String.raw`(?:\s*,\s*|\s+)`;

// The old-color search accepts only a complete expression, in comma or space
// syntax, so malformed text such as `rgb(47,111,222garbage` is not flagged.
const OLD_RGB_OPEN = String.raw`rgba?\(\s*`;
const COMMA = String.raw`\s*,\s*`;
const SPACE = String.raw`\s+`;
const ALPHA = String.raw`(?:\d+(?:\.\d+)?|\.\d+)%?`;

// Searches for the old color. The hex form also matches when an alpha pair
// follows (#2f6fdeff contains the color) but not inside a longer hex run.
// hsl() and named colors are deliberately not matched.
function oldColorPatterns(hex: string): { hex: RegExp; rgb: RegExp } {
  const [r, g, b] = hexToRgb(hex);
  return {
    hex: new RegExp(`${hex}(?:[0-9a-f]{2})?(?![0-9a-f])`, 'i'),
    rgb: new RegExp(
      `${OLD_RGB_OPEN}(?:${r}${COMMA}${g}${COMMA}${b}(?:${COMMA}${ALPHA})?|${r}${SPACE}${g}${SPACE}${b}(?:\\s*/\\s*${ALPHA})?)\\s*\\)`,
      'i',
    ),
  };
}

// A declared --accent value is the new color only when it is the whole value
// (less a trailing !important): no alpha, no rgba(), and a complete rgb() so
// the channels cannot be truncated.
function newValuePattern(hex: string): RegExp {
  const [r, g, b] = hexToRgb(hex);
  const rgb = String.raw`rgb\(\s*${r}${CHANNEL_SEP}${g}${CHANNEL_SEP}${b}\s*\)`;
  return new RegExp(`^(?:${hex}|${rgb})$`, 'i');
}

/**
 * Copy `css` without comments and with each string emptied to its quotes, so
 * the declaration scan sees only real declarations. A comment opener counts
 * only outside strings and a quote only outside comments.
 */
function stripCommentsAndStrings(css: string): string {
  let out = '';
  let i = 0;
  while (i < css.length) {
    const ch = css[i] as string;
    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? css.length : end + 2;
    } else if (ch === '"' || ch === "'") {
      out += ch;
      i++;
      // An unterminated string ends at the line break, as in CSS.
      while (i < css.length && css[i] !== ch && css[i] !== '\n') {
        i += css[i] === '\\' ? 2 : 1;
      }
      if (css[i] === ch) {
        out += ch;
        i++;
      }
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

// Every --accent declaration in the comment- and string-stripped text must hold the new
// color, because a later declaration overrides an earlier one. Returns the
// failure detail, or undefined when the token is right.
function accentTokenFailure(css: string, hex: string): string | undefined {
  const text = stripCommentsAndStrings(css);
  const values = [...text.matchAll(/(?:^|[\s{;])--accent\s*:\s*([^;}]*)/g)].map(
    (m) => (m[1] as string).replace(/\s*!\s*important\s*$/i, '').trim(),
  );
  if (values.length === 0) return 'no --accent declaration';
  const re = newValuePattern(hex);
  return values.every((v) => re.test(v))
    ? undefined
    : `--accent does not hold ${hex}`;
}

function listFiles(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIPPED_DIRS.has(entry.name)) walk(path);
      } else if (entry.isFile()) {
        out.push(path);
      }
    }
  };
  walk(root);
  return out.sort();
}

/**
 * Resolve `file` once and confirm the result lies inside `root`.
 *
 * Callers must read the returned path, not `file`: reading the original link
 * after the check would let a retargeted symlink escape the boundary.
 *
 * @returns The resolved path, or null when it is outside the root.
 * @throws When `file` or `root` cannot be resolved.
 */
export function resolveInsideRoot(root: string, file: string): string | null {
  const resolved = realpathSync(file);
  const rel = relative(realpathSync(root), resolved);
  const outside = rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel);
  return outside ? null : resolved;
}

// macOS O_NOFOLLOW_ANY (macOS 11+): the open fails with ELOOP when any
// component of the path is a symlink. Node and Bun do not export it in
// fs.constants, so the value comes from <sys/fcntl.h>.
const O_NOFOLLOW_ANY = 0x20000000;

/** What readInsideRoot found at a path. */
export type InsideRead =
  | { kind: 'text'; text: string }
  | { kind: 'missing' }
  | { kind: 'outside' };

/**
 * Turn an ENOENT from reading under `root` into `missing`; rethrow the rest.
 *
 * A removed root raises ENOENT too and must throw, so the root is resolved
 * after the error: one that is gone by now fails there.
 */
function missingUnderRoot(root: string, err: unknown): InsideRead {
  if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
  realpathSync(root);
  return { kind: 'missing' };
}

/**
 * Read `file` as text, only if it lies inside `root`.
 *
 * A resolved pathname can still have a component swapped for a link between
 * the check and the open. On macOS the contained realpath, which has no
 * symlink components, is opened with O_NOFOLLOW_ANY, so a successful open
 * proves no component was relinked, and nothing after the open looks at a
 * pathname again. Elsewhere the file is opened, then the original path is
 * resolved again and must still be contained and name the descriptor's
 * inode; a relink between that re-resolve and its stat can still pass there,
 * a narrow window left open because the supported setup is one macOS host.
 *
 * The open is non-blocking so a FIFO cannot hang the check.
 *
 * @param beforeOpen Test-only hook run after the first resolve and before the
 *   open, to exercise the swap window deterministically.
 * @returns `text` with the file's content; `missing` when `file` does not
 *   exist, including a link with no target and a removal during the read; or
 *   `outside` when it is outside the root or a path component changed under
 *   the check.
 * @throws When `root` does not exist, at entry or by the time a path under it
 *   is found gone, the file is not a regular file, or any other error stops
 *   the read, so a broken measurement exits 127 instead of reading as a
 *   verdict.
 */
export function readInsideRoot(
  root: string,
  file: string,
  beforeOpen?: (resolved: string) => void,
): InsideRead {
  let resolved: string | null;
  try {
    resolved = resolveInsideRoot(root, file);
  } catch (err) {
    return missingUnderRoot(root, err);
  }
  if (resolved === null) return { kind: 'outside' };
  beforeOpen?.(resolved);
  const darwin = process.platform === 'darwin';
  const flags =
    constants.O_RDONLY | constants.O_NONBLOCK | (darwin ? O_NOFOLLOW_ANY : 0);
  let fd: number;
  try {
    fd = openSync(resolved, flags);
  } catch (err) {
    if (darwin && (err as NodeJS.ErrnoException).code === 'ELOOP') {
      return { kind: 'outside' };
    }
    return missingUnderRoot(root, err);
  }
  try {
    const opened = fstatSync(fd);
    if (!darwin) {
      try {
        const again = resolveInsideRoot(root, file);
        if (again === null) return { kind: 'outside' };
        const now = statSync(again);
        if (now.dev !== opened.dev || now.ino !== opened.ino) {
          return { kind: 'outside' };
        }
      } catch (err) {
        return missingUnderRoot(root, err);
      }
    }
    if (!opened.isFile()) throw new Error(`${file} is not a regular file`);
    return { kind: 'text', text: readFileSync(fd, 'utf8') };
  } finally {
    closeSync(fd);
  }
}

function checkAccentSwept(opts: CheckOptions): CheckResult {
  if (opts.old === undefined || opts.new === undefined) {
    throw new UsageError('accent-swept needs --old and --new');
  }
  for (const [flag, value] of [
    ['--old', opts.old],
    ['--new', opts.new],
  ]) {
    if (!HEX_COLOR_RE.test(value as string)) {
      throw new UsageError(
        `${flag} must be a RRGGBB or #RRGGBB hex color, got ${value}`,
      );
    }
  }
  const withHash = (value: string): string =>
    value.startsWith('#') ? value : `#${value}`;
  const oldHex = withHash(opts.old);
  const newHex = withHash(opts.new);
  const prefix = 'ui-fixture: accent-swept width=all:';
  const failures: string[] = [];
  const oldRe = oldColorPatterns(oldHex);
  const hasOld = (text: string): boolean =>
    oldRe.hex.test(text) || oldRe.rgb.test(text);
  const tokensPath = join(opts.root, TOKENS_FILE);
  for (const file of listFiles(opts.root)) {
    // tokens.css is read once, below, through readInsideRoot: reopening it
    // here by pathname would follow a link swapped in after the listing.
    if (file === tokensPath) continue;
    if (hasOld(readFileSync(file, 'utf8'))) {
      failures.push(
        `${prefix} ${relative(opts.root, file)}: old accent ${oldHex}`,
      );
    }
  }
  // A fixture could link tokens.css at a file with the right token that
  // lives outside the app, so the link is never followed out of the root.
  // The file is read through one descriptor opened from a contained path
  // (see readInsideRoot for how each platform closes the retarget race).
  const tokens = readInsideRoot(opts.root, tokensPath);
  if (tokens.kind === 'missing') {
    failures.push(`${prefix} ${TOKENS_FILE}: missing, no --accent token`);
  } else if (tokens.kind === 'outside') {
    failures.push(`${prefix} ${TOKENS_FILE}: tokens.css points outside --root`);
  } else {
    if (hasOld(tokens.text)) {
      failures.push(`${prefix} ${TOKENS_FILE}: old accent ${oldHex}`);
    }
    const failure = accentTokenFailure(tokens.text, newHex);
    if (failure) failures.push(`${prefix} ${TOKENS_FILE}: ${failure}`);
  }
  return { ok: failures.length === 0, failures };
}

/**
 * Run the named check against the fixture under `opts.root`.
 *
 * @throws UsageError for an unknown check or missing options, and the errors
 *   of measureFixture when the page cannot be measured.
 */
export async function runCheck(
  name: string,
  opts: CheckOptions,
): Promise<CheckResult> {
  if (name === 'accent-swept') return checkAccentSwept(opts);
  const spec = Object.hasOwn(CHECKS, name) ? CHECKS[name] : undefined;
  if (!spec) {
    throw new UsageError(
      `unknown check ${name} (known: ${[...Object.keys(CHECKS), 'accent-swept'].join(', ')})`,
    );
  }
  spec.validate?.(opts);
  const widths = [...FIXTURE_WIDTHS];
  const data = await measureFixture(opts.root, spec.page, widths, name);
  const failures: string[] = [];
  for (const width of widths) {
    const reasons = spec.judge(data[width], width, opts);
    if (reasons.length > 0) {
      failures.push(
        `ui-fixture: ${name} width=${width}: ${reasons.join('; ')}`,
      );
    }
  }
  return { ok: failures.length === 0, failures };
}
