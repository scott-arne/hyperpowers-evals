# Plan gate round ledger

## Round 1
Resolved:
- [high] Task 4 verification cannot confirm HTTP 200 or deploy ID — Task 4 Step 2 rewritten: `curl -sS -o /tmp/deploys.html -w '%{http_code}\n'` prints the status; the running row is identified by service/version (`search` / `1.23.0-rc.1`), not ID; row count checked with grep; the fallback check is a diff against the default page.
Noted (non-blocking, also addressed):
- [medium] Canonical-default URL decision overstated — decision reworded to "Sort links omit an empty filter"; the form always submits env/sort/dir and empty/unknown values fall back.
- [low] curl -s cannot verify 200 — same fix as the high finding.
Declined: none
Still open: none
