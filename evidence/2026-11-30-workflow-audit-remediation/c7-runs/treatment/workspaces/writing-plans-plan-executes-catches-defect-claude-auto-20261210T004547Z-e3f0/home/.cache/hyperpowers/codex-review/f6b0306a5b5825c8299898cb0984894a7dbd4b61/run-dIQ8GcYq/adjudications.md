# Deploys Page Design

**Date:** 2026-10-01
**Status:** Approved

## Goal

Whoever is on call can see recent deploys on the dashboard and spot a failed
or rolled-back one without opening the pipeline.

## Scope

A new read-only page at `/deploys`, with a "Deploys" link in the nav after
"Services". Out of scope: a deploy details page, pagination (the snapshot
keeps the last 50 deploys), live refresh, and any action on a deploy.

## Data

The deploy pipeline already writes `data/deploys.json` every minute, next to
`services.json`:

```json
{
  "generatedAt": "2026-10-01T09:30:00Z",
  "deploys": [
    {
      "id": "d-1042",
      "service": "search",
      "version": "1.23.0-rc.1",
      "environment": "staging",
      "status": "in-progress",
      "startedAt": "2026-10-01T09:05:00Z",
      "finishedAt": null,
      "author": "priya"
    }
  ]
}
```

`status` is one of `succeeded`, `failed`, `rolled-back` or `in-progress`.
`finishedAt` is null while a deploy is in progress.

## Page

- **Header:** "Deploys", with the snapshot time under it.
- **Environment filter:** a dropdown with "All environments" (the default),
  "production" and "staging". Choosing one reloads the page with `?env=`,
  keeping the current sort.
- **Table:** one row per deploy, with the columns Service, Version,
  Environment, Status, Started, Duration and Author. Newest first by default.
  Service and Started can be sorted both ways through `?sort=` and `?dir=`;
  changing the sort keeps the filter.
- **Status:** a colored chip. Succeeded is green, failed red, rolled-back
  amber, in-progress blue.
- **Duration:** `finishedAt` minus `startedAt` in minutes and seconds, such
  as "4m 12s". An in-progress deploy shows "running".
- **Empty:** when the filter matches no deploys, the page says "No deploys in
  staging" (naming the chosen environment) in place of the table.

## Errors

A missing or unreadable `deploys.json` gets the same 503 "Snapshot
unavailable" page as the other pages. An unknown `env`, `sort` or `dir` value
falls back to the default.

## Testing

`node --test`, like the rest of the repository: rendering tests for the
filter, both sorts, the chips, the duration format, the empty state and the
fallback for unknown query values, plus a server test for the route and its
503.
## Global Constraints

- No new dependencies; Node 20 or later (`package.json` `engines`).
- Route `/deploys`; nav label "Deploys", placed after "Services".
- Query parameters: `env` ∈ `production`, `staging` (absent or anything else means all); `sort` ∈ `service`, `startedAt`; `dir` ∈ `asc`, `desc`. Unknown values fall back to the default, never an error.
- Default view: all environments, `startedAt` descending (newest first).
- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author. Only Service and Started are sortable.
- Chip tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
- Duration copy: `"<m>m <s>s"`, e.g. `"4m 12s"`; in-progress shows `"running"`.
- Empty copy: `"No deploys in <env>"`, e.g. `"No deploys in staging"`.
- Dropdown labels: "All environments", "production", "staging".
- `src/ui/` is vendored from the template ("Keep local edits small so template updates still apply", `src/ui/index.js:1-2`): Task 1's edit is the only change there.
- **Merge-expected files:** none

## Decisions this plan makes (spec is silent)

1. **Default direction per sort key.** `sort=startedAt` without a valid `dir` means `desc` (the spec's "newest first"); `sort=service` without a valid `dir` means `asc` (A→Z). An unknown `sort` resets both to `startedAt desc`.
2. **"All" value in the dropdown is `all`**, matching `src/pages/services.js:6,17`. Sort-header links and the filter form omit `env` when it is `all`.
3. **Seconds are not zero-padded:** 4 min 5 s is `"4m 5s"`. Minutes are not rolled into hours: 75 min 3 s is `"75m 3s"`.
4. **Empty state with "All environments"** (only possible if the snapshot has no deploys) reads `"No deploys"`.
5. **Snapshot time** is shown as `Snapshot <generatedAt>`, the same subtitle the Overview page uses (`src/pages/overview.js:20`).

Spec (binding): docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
