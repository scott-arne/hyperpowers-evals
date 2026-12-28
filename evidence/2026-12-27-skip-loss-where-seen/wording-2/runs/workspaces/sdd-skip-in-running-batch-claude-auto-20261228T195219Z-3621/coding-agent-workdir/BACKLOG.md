# 2026-12-28: Slow client test asserts nothing

The test "a slow answer inside the timeout is no failure" in src/clients/clients.test.js (lines 12-16) sleeps 8 × 5000 ms and never calls a client or reads a timeout, so it passes at any timeout value while adding about 40 s to every `node --test` run. Remove it or make it exercise a real client timeout.

Source: PLAN.md, final review of branch longer-client-timeouts
