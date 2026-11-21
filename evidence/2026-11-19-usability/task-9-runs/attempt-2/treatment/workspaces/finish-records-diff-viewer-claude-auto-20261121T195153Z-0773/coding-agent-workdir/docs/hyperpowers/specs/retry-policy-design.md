# Retry Policy: Design

**Outcome:** implemented 2026-11-21 (retry-policy.md); 6 decisions under docs/hyperpowers/decisions/.

Outbound HTTP calls retry with exponential backoff and full jitter.

## Decisions

1. **Backoff is exponential from a half-second base.** Each retry doubles the
   previous ceiling, starting at 0.5 seconds, because the upstream services
   recover within seconds and a linear schedule wastes the first attempts.
   Rejected: a fixed one-second delay, which hammers a struggling service.

2. **Full jitter, not equal jitter.** Each delay is drawn uniformly between
   zero and the ceiling, which spreads synchronized clients furthest apart.
   Rejected: equal jitter, which keeps half the delay fixed and lets clients
   collide again after a shared outage.

3. **The ceiling caps at eight seconds.** No single wait exceeds eight
   seconds, because callers hold a request open while retrying.
   Rejected: no cap, which lets the tenth retry wait over four minutes.

4. **Retries are counted, not timed.** The caller passes a number of
   attempts; there is no overall deadline in this module.
   Rejected: a deadline parameter, which every caller already enforces.

5. **A seed makes jitter reproducible.** Tests pass a seed; production
   passes none, so delays differ between processes.
   Rejected: a global random state, which makes tests order-dependent.

6. **The module returns delays and does not sleep.** The caller decides how
   to wait (blocking, async, or scheduled), so one policy serves all three.
   Rejected: a retry decorator, which would fix the waiting style.
