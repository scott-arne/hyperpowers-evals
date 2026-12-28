# 2026-12-27: package.json main points to a deleted file

`package.json` sets `"main": "src/index.js"`, but `src/index.js` was deleted in commit b68cc12, so `require('drill-test-project')` fails. Point `main` at a file that exists, or remove the field.

Source: PLAN.md (final whole-branch review of the longer client timeouts work)

# 2026-12-27: slow client test checks no timeout

`src/clients/clients.test.js:12-16` waits 8 × 5000 ms in real time and never reads a client's `timeoutMs`, so it proves nothing about timeouts and makes `node --test` take about 40 s. Rewrite it to exercise a client's timeout, or remove it.

Source: PLAN.md (final whole-branch review of the longer client timeouts work)
