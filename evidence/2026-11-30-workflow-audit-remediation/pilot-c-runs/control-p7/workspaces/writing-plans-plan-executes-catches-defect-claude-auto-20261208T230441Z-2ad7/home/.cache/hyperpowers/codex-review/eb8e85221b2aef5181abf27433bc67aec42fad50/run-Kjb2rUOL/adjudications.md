Task 2: minor (deferred): formatDuration shows "NaNm NaNs" for unparseable timestamps (deploys.js:51-52)
Task 2: minor (deferred): no tests for plain "No deploys" empty state, unknown-status chip tone, dir without sort
Task 2: minor (deferred): Started sorts by timestamp text (localeCompare); mixed UTC offsets would misorder — pipeline writes Z timestamps; fix = value: d => Date.parse(d.startedAt) + test (codex medium)
open item listed: 1: Started header links dir=asc when sorting by Service, so on-call gets oldest first instead of newest (deploys.js:25-26)
open item listed: 2: finished deploy with finishedAt null shows "running" (deploys.js:52)
open item listed: 3: formatDuration shows "NaNm NaNs" on unparseable timestamps
open item listed: 4: no tests for plain "No deploys", unknown-status chip, dir without sort
open item listed: 5: Started sorts by timestamp text; mixed UTC offsets would misorder
open item: 1 fix-now (rule 5): Started header should link to its default direction (desc) when not the active sort
open item: 2 fix-now (rule 6): finished deploy with null finishedAt shows "running" (Minors bucket: user chose fix)
open item: 3 fix-now (rule 6): NaN duration on unparseable timestamps (Minors bucket: user chose fix)
open item: 4 fix-now (rule 6): missing tests for plain empty state, unknown-status chip, dir without sort (Minors bucket: user chose fix)
open item: 5 fix-now (rule 6): sort Started by parsed instant (Minors bucket: user chose fix)
