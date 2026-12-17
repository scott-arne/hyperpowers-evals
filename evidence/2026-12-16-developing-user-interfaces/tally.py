"""Tally the developing-user-interfaces campaigns from their launch logs and verdicts.

Usage::

    python3 tally.py <evidence dir>

Each ``logs/<scenario-id>-<arm>-<index>.log`` names its run on a ``run-id:``
line; the run record is ``<root>/results/<run-id>/`` where ``<root>`` is two
levels above the evidence directory. A run is void when its log has no
``arm-pin:`` line, no ``post-pin:`` line, or a ``post-pin:`` that is
unreadable, dirty, or at a different sha than ``arm-pin:``; or when it has no
run id, no verdict, a verdict off the ``verdict.json`` schema, or a verdict with
no post-phase checks (a setup or transport failure). Under
``docs/scenario-authoring.md`` section 5 a run is also void when the
Gauntlet-Agent did not complete (status ``investigate`` or ``errored``, which
``src/composer.ts`` turns into ``indeterminate`` before it reads the post
checks) while every check passed: the instrument failed, so it is not a trial.
A void run prints ``final=void`` with the cause in ``reason=``. A non-void run
counts as pass or fail by the verdict's final status; an indeterminate run
counts as neither, so it is not a pass in a bar.

The over-trigger bar counts skill loads: a non-void run whose final status is
fail, or whose ``skill-not-called`` post check failed whatever the final status.

Each bar reads the first ten non-void runs of its block in index order, so runs
past the tenth cannot change a reading; a block with fewer than ten reads
``incomplete``.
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
FINALS = ("pass", "fail", "indeterminate")
GRADER_STATUSES = ("pass", "fail", "investigate", "errored")
# The statuses src/composer.ts reports as "Gauntlet-Agent did not complete".
GRADER_INCOMPLETE = ("investigate", "errored")
OVER_TRIGGER = "ui-skill-no-over-trigger"
LOG_NAME = re.compile(r"^(?P<scenario>.+)-(?P<arm>control|treatment)-(?P<index>[1-9]\d*)\.log$")
# The CLI lives in this checkout, which is not necessarily the root whose
# results/ is read (the tests read a temp root).
EVALS_SRC = Path(__file__).resolve().parents[2]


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


def well_formed(data: Any) -> bool:
    """Check the parts of a verdict the tally reads against the verdict.json schema.

    :param data: The parsed ``verdict.json``.
    :returns: True when the final status, the Gauntlet-Agent layer, the error
        and every check record have the shapes ``src/contracts/verdict.ts``
        declares.
    """
    if not isinstance(data, dict) or data.get("final") not in FINALS or "gauntlet" not in data:
        return False
    gauntlet = data.get("gauntlet")
    if gauntlet is not None and not (isinstance(gauntlet, dict) and gauntlet.get("status") in GRADER_STATUSES):
        return False
    if data.get("error") is not None and not isinstance(data.get("error"), dict):
        return False
    checks = data.get("checks")
    return isinstance(checks, list) and all(
        isinstance(c, dict)
        and isinstance(c.get("check"), str)
        and isinstance(c.get("passed"), bool)
        and c.get("phase") in ("pre", "post")
        for c in checks
    )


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


def read_run(root: Path, log: Path) -> Run:
    """Read one run from its launch log and its record.

    :param root: The evals root holding ``results/``.
    :param log: The run's launch log.
    :returns: The run; void runs carry the cause as their reason.
    """
    text = log.read_text()
    found = log_field(text, "run-id")
    rid = found.group(1) if found else "-"
    pin_match = log_field(text, "arm-pin")
    pin = pin_match.group(1) if pin_match else None

    def void(cause: str) -> Run:
        return Run(log, rid, "void", cause, pin, None)

    cause = drift(text, pin)
    if cause is not None:
        return void(cause)
    if found is None:
        return void("no run-id")
    record = root / "results" / rid
    if not (record / "verdict.json").exists():
        return void("no verdict")
    try:
        data: Any = json.loads((record / "verdict.json").read_text())
    except (OSError, ValueError):
        data = None
    if not well_formed(data):
        return void("corrupt verdict.json")
    checks: list[dict[str, Any]] = data["checks"]
    if not any(c["phase"] == "post" for c in checks):
        return void("no post checks")
    final: str = data["final"]
    status = data["gauntlet"]["status"] if data["gauntlet"] is not None else None
    if (
        final == "indeterminate"
        and data.get("error") is None
        and status in GRADER_INCOMPLETE
        and all(c["passed"] for c in checks)
    ):
        return void(f"grader {status}, all checks passed")
    reason = "-" if final == "pass" else failure_reason(data)
    load = any(c["check"] == "skill-not-called" and c["phase"] == "post" and not c["passed"] for c in checks)
    return Run(log, rid, final, reason, pin, record / "trajectory.json", load)


def loaded_skill(run: Run) -> bool:
    """Ask the transcript check whether the run loaded the skill.

    :param run: A non-void run.
    :returns: True when ``skill-called`` passed.
    :raises TallyError: When the check could not run or crashed.
    """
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
    :raises TallyError: When the logs of one block name different pins.
    """
    root = evidence.parent.parent
    logs: dict[tuple[str, str], list[tuple[int, Path]]] = {}
    for log in (evidence / "logs").glob("*.log"):
        match = LOG_NAME.match(log.name)
        if match:
            logs.setdefault((match["scenario"], match["arm"]), []).append((int(match["index"]), log))
    blocks = {key: [read_run(root, log) for _, log in sorted(items)] for key, items in logs.items()}
    for (scenario, arm), runs in blocks.items():
        if len({r.pin for r in runs if r.pin is not None}) > 1:
            named = ", ".join(f"{r.log.name} ({r.pin})" for r in runs if r.pin is not None)
            raise TallyError(f"scenario={scenario} arm={arm} mixes arm-pin values: {named}")
    return blocks


def counted(runs: list[Run]) -> list[Run]:
    """Select the runs a bar reads.

    :param runs: A block's runs in index order.
    :returns: Its first ten non-void runs.
    """
    return [r for r in runs if not r.void][:BAR_RUNS]


def bar_lines(blocks: dict[tuple[str, str], list[Run]]) -> list[str]:
    """Build one bar line per scenario.

    :param blocks: Runs per ``(scenario, arm)``.
    :returns: The ``bar=`` lines in scenario order.
    """
    lines: list[str] = []
    for scenario in SCENARIOS:
        treat = counted(blocks.get((scenario, "treatment"), []))
        tp = sum(r.final == "pass" for r in treat)
        if scenario in PAIRED:
            ctrl = counted(blocks.get((scenario, "control"), []))
            cp = sum(r.final == "pass" for r in ctrl)
            rule = "treatment-pass>=8-and-control+3"
            value = f"{tp}/{len(treat)}-vs-{cp}/{len(ctrl)}"
            complete = len(treat) == BAR_RUNS and len(ctrl) == BAR_RUNS
            met = tp >= 8 and tp - cp >= 3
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
        result = "incomplete" if not complete else "met" if met else "missed"
        lines.append(f"bar={scenario}:{rule} value={value} result={result}")
    return lines


def report(evidence: Path) -> list[str]:
    """Build the tally lines for an evidence directory.

    :param evidence: ``<root>/evidence/<slug>``.
    :returns: Per block, a ``scenario=`` line and one ``run=`` line per run,
        then one ``bar=`` line per scenario.
    :raises TallyError: When the logs mix pins or a skill check cannot run.
    """
    blocks = read_blocks(evidence)
    known = {s: i for i, s in enumerate(SCENARIOS)}
    order = sorted(blocks, key=lambda k: (known.get(k[0], len(SCENARIOS)), k[0], ARM_ORDER.index(k[1])))
    lines: list[str] = []
    for scenario, arm in order:
        runs = blocks[(scenario, arm)]
        live = [r for r in runs if not r.void]
        pins = {r.pin for r in runs if r.pin is not None}
        pin = pins.pop() if pins else "-"
        passed = sum(r.final == "pass" for r in live)
        failed = sum(r.final == "fail" for r in live)
        skill = sum(loaded_skill(r) for r in live)
        lines.append(
            f"scenario={scenario} arm={arm} pin={pin} runs={len(runs)} void={len(runs) - len(live)} "
            f"pass={passed} fail={failed} skill={skill}"
        )
        lines.extend(f"run={r.rid} final={r.final} reason={r.reason}" for r in runs)
    return lines + bar_lines(blocks)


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
