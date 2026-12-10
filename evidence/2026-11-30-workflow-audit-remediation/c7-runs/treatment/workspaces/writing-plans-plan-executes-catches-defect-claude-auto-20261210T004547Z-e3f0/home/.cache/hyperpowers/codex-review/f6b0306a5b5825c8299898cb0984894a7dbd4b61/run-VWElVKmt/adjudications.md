Task 4: verification only, no code change (90e91c6..90e91c6)
Task 2: minor (deferred): src/pages/deploys.js:10-12 sort/dir resolution ternary is dense (correct, commented)
Task 2: minor (deferred): Started column shows raw ISO timestamp (spec silent)
Task 3: minor (deferred): src/server.js deploys import not alphabetical
Final: ruling: mixed-format ISO timestamps sort wrong — stands: pipeline writes uniform ...Z timestamps; same compare as existing dataTable users
Final: ruling: parsed snapshot without deploys array throws — stands: same contract as services pages; truncated JSON already 503s
Final: ruling: durations >= 1h show as minutes — stands: plan Decision 3, spec asks minutes and seconds
Final: ruling: unknown status gets muted chip — stands: spec enumerates four statuses; muted is component default
open item listed: 1: src/pages/deploys.js:10-12 dense sort/dir ternary
open item listed: 2: Started column shows raw ISO timestamp
open item listed: 3: src/server.js deploys import not alphabetical
open item: 1 dismiss (rule 9): dense ternary is cosmetic, correct, not user-facing
open item: 2 dismiss (rule 9): raw ISO matches Services/Overview format; reviewer: change across all pages separately if wanted
open item: 3 fix-now (rule 4): reorder deploys import alphabetically
