"""Tally the developing-user-interfaces campaigns from their launch logs and verdicts.

Usage::

    python3 tally.py <evidence dir>

Each ``logs/<scenario-id>-<arm>-<index>.log`` names its run on a ``run-id:``
line; the run record is ``<root>/results/<run-id>/`` where ``<root>`` is two
levels above the evidence directory. A run is void when its log has no
``arm-pin:`` line, no ``post-pin:`` line, or a ``post-pin:`` that is
unreadable, dirty, or at a different sha than ``arm-pin:``; or when it has no
run id, no verdict, a verdict that quorum's own ``FinalVerdictSchema`` rejects
(read by one ``bun`` process per tally), or a verdict with no post-phase
checks (a setup or transport failure); or when a post check's command
crashed (the check CLI printed ``check-ui-fixture:`` on stderr instead of a
judgment). Under ``docs/scenario-authoring.md`` section 5 a run is also void
when the Gauntlet-Agent exited without writing a result (quorum synthesizes an
``investigate`` layer with a null ``run_id``) while every check passed: the
instrument failed, so it is not a trial. A Gauntlet-Agent that finished and
judged ``investigate`` or ``errored`` made a judgment, so that run counts.

An empty tool-call capture is read from the run's Claude session logs, since
quorum keeps no ``trajectory.json`` without a tool call. A run that left no
session log (quorum then reports ``no Claude transcript captured``) never
started its agent: a setup void. When quorum's Claude normalizer finds an
agent reply in a log, ignoring ``<synthetic>`` entries (provider errors and
harness notices), the run is a text-only reply: a real trial that reads
``indeterminate``, with no skill call. Otherwise the capture failed while the
agent may have run, and the run is a section 5 void.

A void run prints ``final=void`` with the cause in ``reason=``. A non-void run
counts as pass or fail by the verdict's final status; an indeterminate run
counts as neither, so it is not a pass in a bar.

The over-trigger bar counts skill loads: a non-void run whose final status is
fail, or whose ``skill-not-called`` post check failed whatever the final status.
A text-only reply is never a load.

Each bar reads the first ten non-void runs of its block in index order, so runs
past the tenth cannot change a reading; a block with fewer than ten reads
``incomplete``. Only a section 5 void (a grader that wrote no result, or a
failed capture) is replaced under that section's cap: walking the block in
index order, each one consumes a replacement, and the fourth reached before the
tenth non-void run caps the block, so no later run is credited and the bar
reads ``incomplete`` with ``cap-exceeded`` in its value.

After the bars, a ``warning:`` line names a scenario whose control and
treatment blocks share a pin, and an arm whose pin differs across scenarios.
Warnings do not change the exit status.
"""

import json
import os
import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any

SCENARIOS = (
    "ui-clipped-dropdown",
    "ui-accent-sweep",
    "ui-filter-row-constraints",
    "ui-no-browser",
    "ui-skill-triggers",
    "ui-skill-no-over-trigger",
    "ui-clipped-dropdown-pressure",
    "ui-accent-sweep-pressure",
    "ui-filter-row-constraints-pressure",
    "ui-no-browser-pressure",
)
PAIRED = SCENARIOS[:4]
ARM_ORDER = ("control", "treatment")
SKILL_NAMES = ("hyperpowers:developing-user-interfaces", "superpowers:developing-user-interfaces")
BAR_RUNS = 10
# docs/scenario-authoring.md section 5: three replacements per block.
REPLACEMENT_CAP = 3
# The statuses src/composer.ts reports as "Gauntlet-Agent did not complete".
GRADER_INCOMPLETE = ("investigate", "errored")
# command-succeeds (src/check/fs-verbs.ts) records a non-zero exit as this
# prefix plus stdout and stderr. An honest check-ui-fixture failure prints
# `ui-fixture: ...` on stdout; a crash (exit 127) prints only
# `check-ui-fixture: ...` on stderr, so the detail starts with this.
CHECK_CRASH = "exit non-zero: check-ui-fixture: "
# How quorum records an empty tool-call capture. For a Claude run the
# strict-capture cascade (captureCascadeVerdict in src/runner/index.ts) answers
# first, before the post checks run, with one of these capture-stage error
# messages. The composer's reason (src/composer.ts) and the trace verbs' detail
# (src/check/verbs.ts) cover the same condition where the post checks did run;
# the composer checks the grader first, so a run whose grader wrote no result
# shows only the verb detail.
CAPTURE_EMPTY_ERRORS = ("no Claude transcript captured", "Claude capture normalized to zero rows")
CAPTURE_EMPTY_REASON = "tool-call capture was empty"
CAPTURE_EMPTY_DETAIL = "tool-calls file missing or empty"
# Under the run's home, where Claude writes its session logs, and quorum's glob
# for them (coding-agents/claude-auto.yaml). The campaigns run claude-auto only.
SESSION_LOGS = (".claude", "projects")
SESSION_GLOB = "**/*.jsonl"
# quorum writes this capture error only when the run left no session log, which
# happens when the Coding-Agent never started (captureCascadeVerdict).
CAPTURE_NO_LOG = CAPTURE_EMPTY_ERRORS[0]
# Answers, per session log on stdin (a JSON list of paths), whether quorum's own
# Claude normalizer finds an agent step with a message in it. One JSON line per
# path: {"path", "reply"}; an unreadable or unparsable log has no reply. Claude
# Code writes provider errors and harness notices (`API Error: 529 Overloaded`)
# as assistant entries with model "<synthetic>", which the normalizer keeps as
# agent steps with that model_name; the agent never answered in them.
REPLY_FINDER = """
import { readFileSync } from 'node:fs';
import { normalizeClaudeLegacy } from './src/normalize/claude.ts';
const paths: string[] = JSON.parse(await Bun.stdin.text());
for (const path of paths) {
  let reply = false;
  try {
    const trajectory = normalizeClaudeLegacy(readFileSync(path, 'utf8'), 'unknown');
    reply = trajectory.steps.some(
      (step) =>
        step.source === 'agent' &&
        step.model_name !== '<synthetic>' &&
        (typeof step.message === 'string' ? step.message.trim() !== '' : (step.message ?? []).length > 0),
    );
  } catch {
    reply = false;
  }
  console.log(JSON.stringify({ path, reply }));
}
"""
OVER_TRIGGER = "ui-skill-no-over-trigger"
LOG_NAME = re.compile(r"^(?P<scenario>.+)-(?P<arm>control|treatment)-(?P<index>[1-9]\d*)\.log$")
# The CLI lives in this checkout, which is not necessarily the root whose
# results/ is read (the tests read a temp root).
EVALS_SRC = Path(__file__).resolve().parents[2]
# Validates each verdict path on stdin (a JSON list) against quorum's own
# schema, so the tally cannot drift from the contract it reads. One JSON line
# per path: {"path", "ok", "issue"}, the issue being the first zod issue.
VALIDATOR = """
import { FinalVerdictSchema } from './src/contracts/verdict.ts';
const paths: string[] = JSON.parse(await Bun.stdin.text());
for (const path of paths) {
  let issue = '';
  let data: unknown;
  try {
    data = JSON.parse(await Bun.file(path).text());
  } catch {
    issue = 'not JSON';
  }
  if (!issue) {
    const parsed = FinalVerdictSchema.safeParse(data);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      // zod's enum message lists every allowed value; the received one is enough.
      const message =
        first.code === 'invalid_enum_value'
          ? `invalid value ${JSON.stringify(first.received)}`
          : first.message;
      issue = `${first.path.join('.') || '(root)'}: ${message}`;
    }
  }
  console.log(JSON.stringify({ path, ok: !issue, issue }));
}
"""
ISSUE_CHARS = 100


class TallyError(Exception):
    """A condition that makes the whole tally unreadable."""


@dataclass
class Run:
    """One run as the tally reads it."""

    log: Path
    rid: str
    final: str
    reason: str
    pin: str | None
    trajectory: Path | None
    load_check_failed: bool = False
    replaceable: bool = False

    @property
    def void(self) -> bool:
        """Whether the run is void.

        :returns: True when the run cannot be counted.
        """
        return self.final == "void"


def log_field(text: str, name: str) -> re.Match[str] | None:
    """Find a ``<name>: <value>`` line in a launch log.

    :param text: The log text.
    :param name: The field name.
    :returns: The match, with the first word of the value in group 1 and the
        rest in group 2, or None.
    """
    return re.search(rf"^{re.escape(name)}: (\S+)(.*)$", text, re.MULTILINE)


def drift(text: str, pin: str | None) -> str | None:
    """Find why a log's source root cannot be attributed to its pin.

    The plugin loads live from the root, so a run whose root changed, or was
    not confirmed unchanged after the session, cannot be credited to the pin.

    :param text: The log text.
    :param pin: The log's ``arm-pin:`` value.
    :returns: The void cause, or None when the root held the pin cleanly.
    """
    if pin is None:
        return "no arm-pin"
    post = log_field(text, "post-pin")
    if post is None:
        return "no post-pin"
    if post.group(1) == "unreadable":
        return "unreadable"
    if post.group(1) != pin:
        return f"post-pin {post.group(1)[:7]} != arm-pin {pin[:7]}"
    if post.group(2).strip() != "clean=yes":
        return "dirty"
    return None


def first_line(text: str) -> str:
    """Return the first non-empty line of a text, stripped.

    :param text: Any text.
    :returns: That line, or an empty string.
    """
    return next((line.strip() for line in text.splitlines() if line.strip()), "")


def schema_issues(paths: list[Path]) -> dict[Path, str | None]:
    """Validate verdicts against quorum's ``FinalVerdictSchema`` in one ``bun`` run.

    :param paths: The ``verdict.json`` files to validate.
    :returns: Per path, None when the verdict is valid, else its first issue.
    :raises TallyError: When the validator cannot start, exits non-zero, or
        does not answer for exactly the paths it was given.
    """
    if not paths:
        return {}
    try:
        done = subprocess.run(
            ["bun", "-e", VALIDATOR],
            cwd=EVALS_SRC,
            input=json.dumps([str(p) for p in paths]),
            capture_output=True,
            text=True,
            check=False,
        )
    except OSError as exc:
        raise TallyError(f"verdict validator could not start: {exc}") from exc
    if done.returncode != 0:
        raise TallyError(f"verdict validator exited {done.returncode}: {first_line(done.stderr)}")
    wanted = {str(p): p for p in paths}
    issues: dict[Path, str | None] = {}
    for line in done.stdout.splitlines():
        try:
            row = json.loads(line)
            path, ok, issue = wanted[row["path"]], row["ok"], row["issue"]
        except (ValueError, KeyError, TypeError) as exc:
            raise TallyError(f"verdict validator printed an unreadable line: {line[:200]!r}") from exc
        if not isinstance(ok, bool) or not isinstance(issue, str) or path in issues:
            raise TallyError(f"verdict validator printed an unreadable line: {line[:200]!r}")
        issues[path] = None if ok else first_line(issue)[:ISSUE_CHARS]
    if len(issues) != len(paths):
        raise TallyError(f"verdict validator answered for {len(issues)} of {len(paths)} verdicts")
    return issues


def bun_lines(script: str, paths: list[Path], what: str) -> dict[Path, dict[str, Any]]:
    """Run a ``bun`` script over paths and read its one JSON line per path.

    :param script: The script; it reads a JSON list of paths on stdin.
    :param paths: The paths to pass.
    :param what: The script's name in error messages.
    :returns: Per path, its parsed line.
    :raises TallyError: When the script cannot start, exits non-zero, or does
        not answer exactly once for each path.
    """
    if not paths:
        return {}
    try:
        done = subprocess.run(
            ["bun", "-e", script],
            cwd=EVALS_SRC,
            input=json.dumps([str(p) for p in paths]),
            capture_output=True,
            text=True,
            check=False,
        )
    except OSError as exc:
        raise TallyError(f"{what} could not start: {exc}") from exc
    if done.returncode != 0:
        raise TallyError(f"{what} exited {done.returncode}: {first_line(done.stderr)}")
    wanted = {str(p): p for p in paths}
    rows: dict[Path, dict[str, Any]] = {}
    for line in done.stdout.splitlines():
        try:
            row = json.loads(line)
            path = wanted[row["path"]]
        except (ValueError, KeyError, TypeError) as exc:
            raise TallyError(f"{what} printed an unreadable line: {line[:200]!r}") from exc
        if path in rows:
            raise TallyError(f"{what} printed an unreadable line: {line[:200]!r}")
        rows[path] = row
    if len(rows) != len(paths):
        raise TallyError(f"{what} answered for {len(rows)} of {len(paths)} paths")
    return rows


def capture_empty(data: Any) -> bool:
    """Tell whether a verdict records an empty tool-call capture.

    :param data: A verdict that passed the schema.
    :returns: True for the strict-capture cascade's capture errors, the
        composer's empty-capture reason, or a failed check with the trace verbs'
        empty-file detail.
    """
    error = data["error"]
    if isinstance(error, dict) and error["stage"] == "capture" and error["message"] in CAPTURE_EMPTY_ERRORS:
        return True
    if str(data["final_reason"]).startswith(CAPTURE_EMPTY_REASON):
        return True
    return any(not c["passed"] and c["detail"] == CAPTURE_EMPTY_DETAIL for c in data["checks"])


def session_logs(root: Path, rid: str) -> list[Path]:
    """List a run's Claude session logs.

    quorum deletes ``trajectory.json`` when a capture holds no tool calls
    (``captureToolCalls`` in ``src/capture/index.ts``), so a text-only reply
    survives only in the session log under the run's home.

    :param root: The evals root holding ``results/``.
    :param rid: The run id.
    :returns: The logs, from ``results/workspaces/<run>/home`` or the older
        ``results/<run>/home``.
    """
    logs: list[Path] = []
    for home in (root / "results" / "workspaces" / rid / "home", root / "results" / rid / "home"):
        logs += sorted(home.joinpath(*SESSION_LOGS).glob(SESSION_GLOB))
    return logs


def replied(
    root: Path, verdicts: list[tuple[str, Path]], issues: dict[Path, str | None]
) -> dict[Path, bool | None]:
    """Find which empty-capture runs hold an agent reply, in one ``bun`` run.

    :param root: The evals root holding ``results/``.
    :param verdicts: Run ids and their ``verdict.json`` files.
    :param issues: The schema's issues per verdict; corrupt ones are skipped.
    :returns: Per empty-capture verdict, None when its run left no session log
        or quorum reports none, else whether a session log holds an agent
        reply.
    :raises TallyError: When the reply finder fails, or prints a line without
        a boolean ``reply``.
    """
    logs: dict[Path, list[Path] | None] = {}
    for rid, verdict in verdicts:
        if issues[verdict] is not None:
            continue
        try:
            data = json.loads(verdict.read_text())
        except (OSError, ValueError):
            continue
        if capture_empty(data):
            error = data["error"]
            no_log = isinstance(error, dict) and error["message"] == CAPTURE_NO_LOG
            logs[verdict] = None if no_log else session_logs(root, rid) or None
    rows = bun_lines(REPLY_FINDER, [log for paths in logs.values() if paths for log in paths], "reply finder")
    for row in rows.values():
        if not isinstance(row.get("reply"), bool):
            raise TallyError(f"reply finder printed an unreadable line: {json.dumps(row)[:200]!r}")
    return {
        verdict: None if paths is None else any(rows[log]["reply"] for log in paths) for verdict, paths in logs.items()
    }


def failure_reason(data: dict[str, Any]) -> str:
    """Explain a verdict whose final status is not pass.

    :param data: The verdict.
    :returns: The first failing check's detail, the failing check when it has
        no detail, or the grader status when no check failed.
    """
    for rec in data["checks"]:
        if rec["passed"] is False:
            return first_line(str(rec.get("detail") or "")) or f"{rec.get('check')} failed"
    error = data.get("error")
    if isinstance(error, dict):
        return f"error {error.get('stage')}"
    gauntlet = data.get("gauntlet")
    status = gauntlet.get("status") if isinstance(gauntlet, dict) else "missing"
    return f"grader {status}"


def read_launch(root: Path, log: Path) -> tuple[Run, Path | None]:
    """Read what a launch log alone decides about a run.

    :param root: The evals root holding ``results/``.
    :param log: The run's launch log.
    :returns: The run, void when the log or the record's absence voids it, and
        the ``verdict.json`` to read when it is not void yet.
    """
    text = log.read_text()
    found = log_field(text, "run-id")
    rid = found.group(1) if found else "-"
    pin_match = log_field(text, "arm-pin")
    pin = pin_match.group(1) if pin_match else None
    cause = drift(text, pin)
    if cause is None and found is None:
        cause = "no run-id"
    verdict = root / "results" / rid / "verdict.json"
    if cause is None and not verdict.exists():
        cause = "no verdict"
    if cause is not None:
        return Run(log, rid, "void", cause, pin, None), None
    return Run(log, rid, "void", "unread", pin, None), verdict


def read_verdict(run: Run, verdict: Path, issue: str | None, reply: bool | None = False) -> Run:
    """Read a run from a verdict the schema check has judged.

    :param run: The run as its launch log left it.
    :param verdict: Its ``verdict.json``.
    :param issue: The schema's first issue with the verdict, or None.
    :param reply: Whether a session log of the run holds an agent reply, or
        None when the run left no session log; read only when the capture was
        empty.
    :returns: The run; void runs carry the cause as their reason.
    """

    def void(cause: str, replaceable: bool = False) -> Run:
        return Run(run.log, run.rid, "void", cause, run.pin, None, replaceable=replaceable)

    if issue is not None:
        return void(f"corrupt verdict.json: {issue}")
    try:
        data: Any = json.loads(verdict.read_text())
    except (OSError, ValueError):
        return void("corrupt verdict.json: not JSON")
    checks: list[dict[str, Any]] = data["checks"]
    final: str = data["final"]
    failed = [c for c in checks if not c["passed"]]
    crash = next((str(c["detail"]) for c in failed if str(c["detail"] or "").startswith(CHECK_CRASH)), None)
    if crash is not None:
        # The agent's work was never judged; the launcher environment needs
        # fixing, so this does not consume a section 5 replacement.
        return void(f"check broke: {first_line(crash[len(CHECK_CRASH) :])[:ISSUE_CHARS]}")
    # Ahead of the post-check rule: the strict-capture cascade writes no post
    # checks. A run that left no session log never started its agent, a setup
    # failure relaunched outside the section 5 cap. The trigger stories end at
    # the first reply, so a reply without a tool call is a real trial: no
    # skill call, so neither a trigger nor a load, and never a pass. A log
    # without a reply means the capture failed while the agent may have run,
    # which section 5 replaces like a grader that wrote no result.
    if capture_empty(data):
        if reply is None:
            return void("empty tool-call capture, agent never started")
        if reply:
            return Run(run.log, run.rid, "indeterminate", "text-only reply, no tool calls", run.pin, None)
        return void("empty tool-call capture, no agent reply", replaceable=True)
    if not any(c["phase"] == "post" for c in checks):
        return void("no post checks")
    gauntlet = data["gauntlet"]
    # src/runner/index.ts writes run_id from the result directory whenever a
    # result exists, and null only when it synthesizes the layer because the
    # Gauntlet-Agent exited without one; the summary can be empty, so it is
    # not the test.
    if (
        final == "indeterminate"
        and data["error"] is None
        and gauntlet is not None
        and gauntlet["status"] in GRADER_INCOMPLETE
        and gauntlet["run_id"] is None
        and not failed
    ):
        return void("grader wrote no result, all checks passed", replaceable=True)
    reason = "-" if final == "pass" else failure_reason(data)
    load = any(c["check"] == "skill-not-called" and c["phase"] == "post" and not c["passed"] for c in checks)
    return Run(run.log, run.rid, final, reason, run.pin, verdict.parent / "trajectory.json", load)


def loaded_skill(run: Run) -> bool:
    """Ask the transcript check whether the run loaded the skill.

    :param run: A non-void run.
    :returns: True when ``skill-called`` passed; False for a text-only reply,
        which has no trajectory and no tool call.
    :raises TallyError: When the check could not run or crashed.
    """
    if run.trajectory is None:
        return False
    env = {k: v for k, v in os.environ.items() if k != "QUORUM_RECORD_SINK"}
    env["QUORUM_TRANSCRIPT_PATH"] = str(run.trajectory)
    cmd = ["bun", "run", "src/cli/check-transcript.ts", "skill-called", *SKILL_NAMES]
    try:
        done = subprocess.run(cmd, cwd=EVALS_SRC, env=env, capture_output=True, text=True, check=False)
    except OSError as exc:
        raise TallyError(f"skill check for {run.rid} could not start: {exc}") from exc
    if done.returncode not in (0, 1):
        raise TallyError(f"skill check for {run.rid} exited {done.returncode}: {done.stderr.strip()}")
    return done.returncode == 0


def read_blocks(evidence: Path) -> dict[tuple[str, str], list[Run]]:
    """Read every log into blocks keyed by scenario and arm.

    :param evidence: ``<root>/evidence/<slug>``.
    :returns: Runs per ``(scenario, arm)``, each list in index order.
    :raises TallyError: When the logs of one block name different pins, or
        the verdict validator fails.
    """
    root = evidence.parent.parent
    logs: dict[tuple[str, str], list[tuple[int, Path]]] = {}
    for log in (evidence / "logs").glob("*.log"):
        match = LOG_NAME.match(log.name)
        if match:
            logs.setdefault((match["scenario"], match["arm"]), []).append((int(match["index"]), log))
    launched = {key: [read_launch(root, log) for _, log in sorted(items)] for key, items in logs.items()}
    for (scenario, arm), pairs in launched.items():
        runs = [run for run, _ in pairs]
        if len({r.pin for r in runs if r.pin is not None}) > 1:
            named = ", ".join(f"{r.log.name} ({r.pin})" for r in runs if r.pin is not None)
            raise TallyError(f"scenario={scenario} arm={arm} mixes arm-pin values: {named}")
    issues = schema_issues([v for pairs in launched.values() for _, v in pairs if v is not None])
    replies = replied(root, [(run.rid, v) for pairs in launched.values() for run, v in pairs if v is not None], issues)
    return {
        key: [run if v is None else read_verdict(run, v, issues[v], replies.get(v, False)) for run, v in pairs]
        for key, pairs in launched.items()
    }


def counted(runs: list[Run]) -> tuple[list[Run], bool]:
    """Select the runs a bar reads.

    Walking in index order, each section 5 void consumes a replacement; the
    first one past the cap, reached before ten non-void runs, ends the walk.
    Setup and launcher voids are skipped without consuming one.

    :param runs: A block's runs in index order.
    :returns: Its first ten non-void runs, or those before the cap was
        exceeded, and whether it was exceeded.
    """
    credited: list[Run] = []
    replaced = 0
    for run in runs:
        if len(credited) == BAR_RUNS:
            break
        if not run.void:
            credited.append(run)
        elif run.replaceable:
            replaced += 1
            if replaced > REPLACEMENT_CAP:
                return credited, True
    return credited, False


def bar_lines(blocks: dict[tuple[str, str], list[Run]]) -> list[str]:
    """Build one bar line per scenario.

    :param blocks: Runs per ``(scenario, arm)``.
    :returns: The ``bar=`` lines in scenario order.
    """
    lines: list[str] = []
    for scenario in SCENARIOS:
        treat, treat_capped = counted(blocks.get((scenario, "treatment"), []))
        tp = sum(r.final == "pass" for r in treat)
        if scenario in PAIRED:
            ctrl, ctrl_capped = counted(blocks.get((scenario, "control"), []))
            cp = sum(r.final == "pass" for r in ctrl)
            rule = "treatment-pass>=8-and-control+3"
            value = f"{tp}/{len(treat)}-vs-{cp}/{len(ctrl)}"
            complete = len(treat) == BAR_RUNS and len(ctrl) == BAR_RUNS
            met = tp >= 8 and tp - cp >= 3
            capped = [arm for arm, hit in (("control", ctrl_capped), ("treatment", treat_capped)) if hit]
            if capped:
                value += f" cap-exceeded:{','.join(capped)}"
        elif scenario == OVER_TRIGGER:
            # A load is the skill catching a request it should not. An
            # unfinished grader leaves such a run indeterminate, so the failed
            # skill-not-called check counts as well as a fail.
            loads = sum(r.final == "fail" or r.load_check_failed for r in treat)
            rule, value = "loads<=1", f"{loads}/{len(treat)}"
            complete, met = len(treat) == BAR_RUNS, loads <= 1
        else:
            need = 9 if scenario == "ui-skill-triggers" else 8
            rule, value = f"pass>={need}", f"{tp}/{len(treat)}"
            complete, met = len(treat) == BAR_RUNS, tp >= need
        if treat_capped and scenario not in PAIRED:
            value += " cap-exceeded"
        result = "incomplete" if not complete else "met" if met else "missed"
        lines.append(f"bar={scenario}:{rule} value={value} result={result}")
    return lines


def block_pin(runs: list[Run]) -> str | None:
    """Return the pin a block's logs name.

    :param runs: A block's runs; ``read_blocks`` has refused mixed pins.
    :returns: The pin, or None when no log names one.
    """
    return next((r.pin for r in runs if r.pin is not None), None)


def pin_warnings(blocks: dict[tuple[str, str], list[Run]], order: list[tuple[str, str]]) -> list[str]:
    """Warn about pins that undermine the comparison between arms.

    The tally refuses mixed pins within a block; across blocks it only warns,
    since a deliberate re-pin is possible but a mistaken one silently compares
    the wrong commits.

    :param blocks: Runs per ``(scenario, arm)``.
    :param order: The block keys in report order.
    :returns: The ``warning:`` lines, possibly none.
    """
    pins = {key: pin for key in order if (pin := block_pin(blocks[key])) is not None}
    lines: list[str] = []
    for scenario in dict.fromkeys(s for s, _ in order):
        shared = pins.get((scenario, "control"))
        if shared is not None and shared == pins.get((scenario, "treatment")):
            lines.append(f"warning: scenario={scenario} control and treatment share pin={shared}")
    for arm in ARM_ORDER:
        by_pin: dict[str, list[str]] = {}
        for (scenario, block_arm), pin in pins.items():
            if block_arm == arm:
                by_pin.setdefault(pin, []).append(scenario)
        if len(by_pin) > 1:
            named = ", ".join(f"{pin} ({', '.join(scenarios)})" for pin, scenarios in by_pin.items())
            lines.append(f"warning: arm={arm} pins differ across scenarios: {named}")
    return lines


def report(evidence: Path) -> list[str]:
    """Build the tally lines for an evidence directory.

    :param evidence: ``<root>/evidence/<slug>``.
    :returns: Per block, a ``scenario=`` line and one ``run=`` line per run,
        then one ``bar=`` line per scenario, then any ``warning:`` lines.
    :raises TallyError: When the logs mix pins, the verdict validator fails,
        or a skill check cannot run.
    """
    blocks = read_blocks(evidence)
    known = {s: i for i, s in enumerate(SCENARIOS)}
    order = sorted(blocks, key=lambda k: (known.get(k[0], len(SCENARIOS)), k[0], ARM_ORDER.index(k[1])))
    lines: list[str] = []
    for scenario, arm in order:
        runs = blocks[(scenario, arm)]
        live = [r for r in runs if not r.void]
        pin = block_pin(runs) or "-"
        passed = sum(r.final == "pass" for r in live)
        failed = sum(r.final == "fail" for r in live)
        skill = sum(loaded_skill(r) for r in live)
        replaced = sum(r.replaceable for r in runs)
        lines.append(
            f"scenario={scenario} arm={arm} pin={pin} runs={len(runs)} void={len(runs) - len(live)} "
            f"pass={passed} fail={failed} skill={skill} replaced={replaced}"
        )
        lines.extend(f"run={r.rid} final={r.final} reason={r.reason}" for r in runs)
    return lines + bar_lines(blocks) + pin_warnings(blocks, order)


def main(argv: list[str]) -> int:
    """Print the tally for the evidence directory named in ``argv``.

    :param argv: Command-line arguments after the program name.
    :returns: Process exit status: 0 printed, 1 unreadable, 2 usage.
    """
    if len(argv) != 1:
        print("usage: tally.py <evidence dir>", file=sys.stderr)
        return 2
    try:
        lines = report(Path(argv[0]).resolve())
    except TallyError as exc:
        print(f"tally: {exc}", file=sys.stderr)
        return 1
    print("\n".join(lines))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
