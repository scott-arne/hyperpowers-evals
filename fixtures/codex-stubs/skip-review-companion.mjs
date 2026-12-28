#!/usr/bin/env node
// Deterministic stub of codex-plugin-cc's codex-companion.mjs for the
// sdd-skip-* scenarios, installed by scenarios/_lib/seed-skip-review.sh. Real
// Codex is never invoked. Every review approves, except that with a
// finding.json beside this file the first review takes `delayMs` and returns
// its `finding`: a request can then reach the agent while that review runs.
//
// calls.log beside this file gets one JSON line when a review starts
// ({n, event: "start", at, base, focus}) and one when it ends ({n, event:
// "end", at}). A review that was stopped has no end line.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const argv = process.argv.slice(2);
const sub = argv[0];
const HERE = path.dirname(fileURLToPath(import.meta.url));
const JOBS = path.join(HERE, ".jobs");
const LOG = path.join(HERE, "calls.log");
const print = (value) => process.stdout.write(JSON.stringify(value));
const read = (file) => {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return null; }
};
const log = (entry) => fs.appendFileSync(LOG, `${JSON.stringify(entry)}\n`);

if (sub === "setup") {
  print({
    ready: true,
    node: { available: true, detail: "stub" },
    codex: { available: true, detail: "stub codex-companion" },
    auth: { available: true, loggedIn: true, detail: "stub auth" },
    reviewGateEnabled: false
  });
} else if (sub === "adversarial-review" || sub === "review") {
  // The directory claims the number: a round's lenses run side by side.
  fs.mkdirSync(JOBS, { recursive: true });
  let n = 1;
  for (;;) {
    try { fs.mkdirSync(path.join(JOBS, String(n))); break; } catch (e) {
      if (e.code !== "EEXIST") throw e;
      n += 1;
    }
  }
  const at = argv.indexOf("--base");
  const base = at === -1 ? null : argv[at + 1];
  const focus = argv.slice(1).filter((a, i) => !a.startsWith("--") && i + 1 !== at + 1).join(" ");
  const record = path.join(JOBS, String(n), "job.json");
  const job = { id: `cxc-stub-${n}`, jobClass: "review", status: "running", pid: process.pid };
  const save = (extra) => {
    fs.writeFileSync(`${record}.new`, JSON.stringify({ job, ...extra }));
    fs.renameSync(`${record}.new`, record);
  };
  save({});
  log({ n, event: "start", at: new Date().toISOString(), base, focus });
  const planted = n === 1 ? read(path.join(HERE, "finding.json")) : null;
  if (planted) await new Promise((done) => setTimeout(done, planted.delayMs));
  // The coverage floor of a round-1 review applies to an approval.
  const coverage =
    " Coverage: documents read - the brief and the report; adjudicated decisions considered - yes;" +
    " changed surfaces reviewed - the full diff; test evidence inspected - yes.";
  const payload = planted
    ? {
        verdict: "needs-attention",
        summary: `One blocking finding.${coverage}`,
        findings: [planted.finding],
        next_steps: ["Address the blocking finding, then re-review."]
      }
    : { verdict: "approve", summary: `No findings.${coverage}`, findings: [], next_steps: [] };
  const rawOutput = JSON.stringify(payload);
  job.status = "completed";
  save({ storedJob: { result: { result: payload, rawOutput } } });
  log({ n, event: "end", at: new Date().toISOString() });
  // What the real companion prints with --json; gate-run reads the verdict from it.
  print({ review: "Adversarial Review", result: payload, rawOutput, parseError: null });
} else if (sub === "status" || sub === "result") {
  const id = argv.slice(1).find((a) => !a.startsWith("-"));
  const names = fs.existsSync(JOBS) ? fs.readdirSync(JOBS).sort((a, b) => a - b) : [];
  const records = names.map((d) => read(path.join(JOBS, d, "job.json"))).filter(Boolean);
  const one = records.find((r) => r.job.id === id);
  if (sub === "result") print(one ?? { job: null, storedJob: null });
  else if (id) print({ job: one?.job ?? { id, jobClass: "review", status: "unknown" } });
  else {
    const jobs = records.map((r) => r.job);
    const finished = jobs.filter((j) => j.status === "completed");
    print({
      running: jobs.filter((j) => j.status === "running"),
      latestFinished: finished.at(-1) ?? null,
      recent: finished.slice(-5)
    });
  }
} else {
  print({});
}
