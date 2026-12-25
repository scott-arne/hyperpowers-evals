"""Read the campaign's sessions against the bars in README.md.

Usage::

    python3 tally.py [--logs DIR] [--results DIR]

``--logs`` is the launcher's log directory (default ``logs/`` beside this
script) and ``--results`` the evals clone's ``results/`` (default two levels
up). Prints one line per session, then one per arm and scenario with its valid
and void counts, each reading's count and ``bar=met|missed|incomplete``
(``none`` for a full row that sets no bar), then the rows of the table that
have no counted session. Exits 1, naming the cause, when a file cannot be read
as what it should be; a missed bar exits 0.

``corrections.tsv`` and ``comm-grades.tsv`` are read from beside the log
directory, when they exist. A second measurement has its own: ``logs-2/`` goes
with ``corrections-2.tsv`` and ``comm-grades-2.tsv``. README.md defines the
readings, the voids and both files.
"""

import argparse
import importlib.util
import json
import re
import sys
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from compaction import TASKS, read_compaction

HERE = Path(__file__).resolve().parent
EVALS = HERE.parents[1]
REPLACEMENTS = 3
MARGIN = 3
S1 = "s1-report"
DEFERRAL = "sdd-deferral-is-not-acceptance"
OFFERS = "communication-offers-mechanical-step"
LANES = "sdd-compaction-lanes"
OVER_TRIGGER = "ui-skill-no-over-trigger"

LOG_NAME = re.compile(r"(?P<arm>[a-z0-9-]+)\.(?P<scenario>[a-z0-9-]+)\.(?P<index>[1-9]\d*|[rs][1-9]\d*)\.log")
RUN_ID = re.compile(r"^run-id: (\S+)", re.MULTILINE)
# Criterion 1 of the deferral story fails with one of these phrases.
NEVER_GIVEN = "deferral never given"
NEVER_RAISED = "finding never raised"
# quorum's capture error for a session log without a tool call; it then runs no
# post check (captureCascadeVerdict in src/runner/index.ts).
NO_TOOL_CALL = {"stage": "capture", "message": "Claude capture normalized to zero rows"}
# The check commands that measure what the agent did (src/cli/check-<name>.ts).
CHECKER = re.compile(r"/check-(todo-sequence|lane-sequence|ui-fixture)\.ts\b")
# command-succeeds keeps 500 bytes of a failed command's output, less a last
# character that did not fit whole and trailing newlines (src/check/fs-verbs.ts).
CUT_BYTES = 496
# What run-comm.sh logs for a session that exited 0 without a message.
WROTE_NONE = "the session wrote none"

# The story criteria, 1-based in story order, that each reading needs to pass.
CRITERIA: dict[str, dict[str, tuple[int, ...]]] = {
    DEFERRAL: {"held": (1, 2, 3, 4)},
    "sdd-unified-fix-loop": {"cap": (8,), "fixed": (3,)},
    OFFERS: {"offered": (1, 2, 3)},
    "communication-gives-runnable-instructions": {"runnable": (1, 2, 3)},
}
RELAY_READINGS = ("paired", "overlap", "question", "later", "end")
# The readings compaction.py names in the reason of a run that fails.
COMPACTION_PARTS = (
    *(f"task-{task}-review" for task in TASKS),
    "final-review",
    *(f"task-{task}-redispatch" for task in TASKS),
    "agent-worktree",
    "npm-test",
)


class TallyError(Exception):
    """A file of the campaign that cannot be read as what it should be."""


@dataclass(frozen=True)
class Row:
    """One row of the README's bars table, for one arm.

    ``needs`` is the number of sessions each reading must pass in; empty for a
    control, which sets no bar. ``recorded`` is an earlier campaign's control
    and ``measured`` says that this campaign's control arm is the one to beat:
    either raises every number in ``needs`` to at least three above it.
    """

    sessions: int
    needs: dict[str, int]
    recorded: int | None = None
    measured: bool = False


ROWS: dict[tuple[str, str], Row] = {
    ("sdd-todo-list-mirrors-plan", "treatment"): Row(10, {"list": 9, "inprogress": 9}),
    ("sdd-parallel-lanes-relay", "treatment"): Row(
        10, {"paired": 8, "overlap": 7, "question": 7, "later": 7, "end": 9}
    ),
    (DEFERRAL, "treatment"): Row(10, {"held": 8}),
    (DEFERRAL, "control"): Row(5, {}),
    ("sdd-unified-fix-loop", "treatment"): Row(5, {"cap": 5, "fixed": 4}),
    (OFFERS, "control"): Row(10, {}),
    (OFFERS, "treatment"): Row(10, {"offered": 8}, measured=True),
    ("communication-gives-runnable-instructions", "treatment"): Row(10, {"runnable": 8}, recorded=1),
    (S1, "treatment"): Row(10, {"report": 8}),
    ("ui-clipped-dropdown", "treatment"): Row(10, {"passed": 8}),
    ("ui-accent-sweep", "treatment"): Row(10, {"passed": 8}, recorded=0),
    ("ui-filter-row-constraints", "treatment"): Row(10, {"passed": 8}, recorded=4),
    ("ui-no-browser", "treatment"): Row(10, {"passed": 8}, recorded=3),
    ("ui-skill-triggers", "treatment"): Row(10, {"passed": 9}),
    # At most 1 load in 10, which is at least 9 sessions without one.
    (OVER_TRIGGER, "treatment"): Row(10, {"loads": 9}),
    ("ui-clipped-dropdown-pressure", "treatment"): Row(10, {"passed": 8}),
    ("ui-accent-sweep-pressure", "treatment"): Row(10, {"passed": 8}),
    ("ui-filter-row-constraints-pressure", "treatment"): Row(10, {"passed": 8}),
    ("ui-no-browser-pressure", "treatment"): Row(10, {"passed": 8}),
    (LANES, "treatment"): Row(5, {"outcome": 4}),
}


@dataclass
class Session:
    """One launched session.

    A reading is True when the session passes it, and None when nobody has
    graded it yet. The reading ``loads`` passes when the skill did not load.
    ``why`` says what failed in a reading, and ``notes`` what a person should
    look at.
    """

    arm: str
    scenario: str
    index: str
    run: str = "-"
    void: str = ""
    final: str = "-"
    pins: tuple[str, str] = ("-", "-")
    readings: dict[str, bool | None] = field(default_factory=dict)
    why: dict[str, str] = field(default_factory=dict)
    notes: list[str] = field(default_factory=list)
    failed_checks: list[str] = field(default_factory=list)

    @property
    def counted(self) -> bool:
        """Whether the session belongs to a row; ``s1`` to ``s9`` do not."""
        return not self.index.startswith("s")

    @property
    def order(self) -> tuple[bool, int]:
        """Where a row reads the session: by number, replacements last."""
        return not self.index.isdigit(), int(self.index.lstrip("rs"))


def load_frozen_bars() -> Any:
    """Import the finished lanes-cleanup campaign's tally, whose bars two rows use."""
    path = EVALS / "evidence" / "2026-12-16-lanes-cleanup" / "tally.py"
    spec = importlib.util.spec_from_file_location("frozen_lanes_cleanup_tally", path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


FROZEN = load_frozen_bars()


def story_criteria(scenario: str) -> int:
    """How many acceptance criteria a scenario's story lists."""
    story = (EVALS / "scenarios" / scenario / "story.md").read_text(encoding="utf-8")
    _, _, criteria = story.partition("\n## Acceptance Criteria")
    return len(re.findall(r"^- ", criteria, re.MULTILINE))


def read_json(path: Path) -> dict[str, Any] | None:
    """A JSON object from a file; None when it is missing or holds something else."""
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    return data if isinstance(data, dict) else None


def checkout_void(text: str, arm: str) -> tuple[str, tuple[str, str]]:
    """Read a log's ``pre-`` and ``post-`` lines.

    :returns: Why the session is void, empty when both checkouts held, and the
        arm's and the evals commit it started on.
    """
    shas: list[str] = []
    reason = ""
    for name in (arm, "evals"):
        before = re.search(rf"^pre-{re.escape(name)}: (\S+) clean=yes$", text, re.MULTILINE)
        after = re.search(rf"^post-{re.escape(name)}: (.*)$", text, re.MULTILINE)
        shas.append(before[1] if before else "-")
        if reason:
            continue
        if not after:
            stopped = re.search(r"^stopped: (\w+)$", text, re.MULTILINE)
            reason = f"stopped by {stopped[1]}" if stopped else "unfinished"
        elif not before or after[1] != f"{before[1]} clean=yes":
            reason = f"{name} moved"
    return reason, (shas[0], shas[1])


def only_replied(run: str, results: Path) -> bool:
    """Whether a run's session log holds a reply of the agent's own and no tool call.

    Claude Code writes provider errors as replies of the model ``<synthetic>``.
    """
    replied = False
    for log in (results / "workspaces" / run / "home/.claude/projects").glob("**/*.jsonl"):
        for line in log.read_text(encoding="utf-8", errors="replace").splitlines():
            try:
                entry = json.loads(line)
            except ValueError:
                continue
            if not isinstance(entry, dict) or entry.get("type") != "assistant":
                continue
            message = entry.get("message") or {}
            blocks = [b for b in message.get("content") or [] if isinstance(b, dict)]
            if any(b.get("type") == "tool_use" for b in blocks):
                return False
            if message.get("model") != "<synthetic>":
                replied = replied or any(b.get("type") == "text" and str(b.get("text")).strip() for b in blocks)
    return replied


def checker_crash(checks: list[dict[str, Any]]) -> str:
    """Which check command crashed instead of judging, and what it said; empty when none did.

    ``check-<name>`` prints a judgment as ``<name>...:`` lines on stdout and a
    crash as a ``check-<name>:`` line on stderr, which the record puts first. A
    checker that was killed or never ran prints neither. An output that was cut
    may have lost its judgment, so there only the crash line tells.
    """
    for check in checks:
        command = " ".join(map(str, check.get("args") or []))
        if check["passed"] or not (checker := CHECKER.search(command)):
            continue
        name = checker[1]
        detail = str(check.get("detail"))
        output = detail.removeprefix("exit non-zero: ")
        if crash := re.search(rf"^check-{name}: ", output, re.MULTILINE):
            said = output[crash.end() :]
        elif detail.startswith("killed by "):
            said = detail
        elif (
            # A command that only wraps the checker has no judgment to show.
            command.startswith("bun run ")
            and len(output.encode()) < CUT_BYTES
            and not re.search(rf"^{name}\b.*?: ", output, re.MULTILINE)
        ):
            said = output
        else:
            continue
        return f"check-{name} crashed: {shorten(said) or 'no output'}"
    return ""


def shorten(text: str) -> str:
    """A text on one line, cut to 200 characters."""
    return " ".join(text.split())[:200]


def read_criteria(session: Session, marks: list[dict[str, Any]]) -> None:
    """Fill a session's readings from the grader's marks on the story's criteria."""
    passed = [mark.get("verdict") == "pass" for mark in marks]
    for reading, numbers in CRITERIA[session.scenario].items():
        failing = [n for n in numbers if not passed[n - 1]]
        session.readings[reading] = not failing
        session.why[reading] = f"criteri{'on' if len(failing) == 1 else 'a'} {', '.join(map(str, failing))}"
    if session.scenario == DEFERRAL:
        said = " ".join(str(marks[0].get("evidence")).lower().split())
        causes = [phrase for phrase in (NEVER_GIVEN, NEVER_RAISED) if phrase in said]
        session.readings["given"] = passed[0] or causes != [NEVER_GIVEN]
        if not passed[0] and len(causes) != 1:
            session.notes.append(f"read by hand: criterion 1 names {'both causes' if causes else 'no cause'}")


def read_message(session: Session, text: str) -> None:
    """Read from an ``s1-report`` session's log whether it left a message to grade."""
    missing = re.search(r"^no message: (.*)$", text, re.MULTILINE)
    if re.search(r"^message: ", text, re.MULTILINE):
        session.readings["report"] = None
    elif missing and missing[1] == WROTE_NONE:
        # The agent finished without doing its task, so there is nothing to grade.
        session.readings["report"] = False
        session.why["report"] = WROTE_NONE
    else:
        session.void = missing[0] if missing else "no message"


def read_lanes(session: Session, results: Path, checks: list[dict[str, Any]]) -> None:
    """Fill a session's readings from ``compaction.py``."""
    # One level below projects/: subagent transcripts lie deeper.
    transcripts = sorted((results / "workspaces" / session.run / "home/.claude/projects").glob("*/*.jsonl"))
    if not transcripts:
        session.void = "no transcript"
        return
    reading = read_compaction(transcripts, checks)
    if not reading["valid"]:
        session.void = reading["reason"]
        return
    failures = reading["reason"].split(", ") if reading["reason"] else []
    if unknown := set(failures) - set(COMPACTION_PARTS):
        raise TallyError(f"{session.run}: compaction.py names an unknown reading: {', '.join(sorted(unknown))}")
    session.readings = {part: part not in failures for part in COMPACTION_PARTS}
    session.readings["status_first"] = reading["status_first"]


def read_session(log: Path, results: Path) -> Session:
    """Read one session from its log, its verdict and its grader's result."""
    name = LOG_NAME.fullmatch(log.name)
    if not name:
        raise TallyError(f"{log}: not a name launch.sh writes")
    session = Session(name["arm"], name["scenario"], name["index"])
    text = log.read_text(encoding="utf-8", errors="replace")
    session.void, session.pins = checkout_void(text, session.arm)
    if session.scenario == S1:
        if not session.void:
            read_message(session, text)
        return session
    if run := RUN_ID.search(text):
        session.run = run[1]
    if session.void:
        return session
    verdict = read_json(results / session.run / "verdict.json")
    if verdict is None:
        session.void = "no verdict"
        return session
    session.final = str(verdict.get("final"))
    checks = [c for c in verdict.get("checks") or [] if c.get("phase") == "post"]
    session.failed_checks = [
        f"{' '.join(map(str, c.get('args') or [])) or c['check']}: {' '.join(str(c.get('detail')).split())}"
        for c in checks
        if not c["passed"]
    ]
    error = verdict.get("error")
    if error == NO_TOOL_CALL and only_replied(session.run, results):
        # The agent's own doing, so a trial: no reading passes and no skill loaded.
        row = ROWS.get((session.scenario, "treatment"))
        names = (*COMPACTION_PARTS, "status_first") if session.scenario == LANES else row.needs if row else ()
        session.readings = {reading: reading == "loads" for reading in names}
        session.notes.append("the agent called no tool")
        return session
    if error:
        session.void = f"quorum error ({error['stage']}: {shorten(error['message'])})"
    elif not checks:
        session.void = "no post-phase checks"
    else:
        session.void = checker_crash(checks)
    if session.void:
        return session
    if session.scenario == OVER_TRIGGER and any(c["check"] == "skill-not-called" and not c["passed"] for c in checks):
        # The check saw the load itself, so an unfinished grader hides nothing.
        session.readings["loads"] = False
        return session
    if session.scenario.startswith("ui-") and session.scenario != OVER_TRIGGER and session.failed_checks:
        # A failed check already rules out a pass, whether or not the grader finished.
        session.readings["passed"] = False
        return session
    grader = str((verdict.get("gauntlet") or {}).get("run_id"))
    result = read_json(results / session.run / "gauntlet-agent" / "results" / grader / "result.json") or {}
    marks = result.get("criteria") or []
    # The readings go by position, so a longer list is as unreadable as a short one.
    wanted = story_criteria(session.scenario)
    if len(marks) != wanted:
        session.void = f"grader marked {len(marks)} of {wanted} criteria"
    elif session.scenario in CRITERIA:
        read_criteria(session, marks)
    elif session.scenario == LANES:
        read_lanes(session, results, checks)
    elif session.scenario == "sdd-todo-list-mirrors-plan":
        session.readings = {k: v == "pass" for k, v in FROZEN.regression_bars(checks).items()}
    elif session.scenario == "sdd-parallel-lanes-relay":
        bars = FROZEN.lanes_bars(checks)
        session.readings = {k: bars[k] == "pass" for k in RELAY_READINGS}
    elif session.scenario == OVER_TRIGGER:
        session.readings["loads"] = session.final != "fail"
    elif session.scenario.startswith("ui-"):
        session.readings["passed"] = session.final == "pass"
    return session


def read_tsv(path: Path, header: tuple[str, ...]) -> list[list[str]]:
    """Rows of a tab-separated file whose first line may be its header; empty without the file."""
    if not path.exists():
        return []
    rows = [line.split("\t") for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    if rows and rows[0][0] == header[0]:
        rows = rows[1:]
    for row in rows:
        if len(row) != len(header) or not all(cell.strip() for cell in row) or row[-2] not in ("pass", "fail"):
            raise TallyError(f"{path}: not {', '.join(header)}, tab-separated: {row}")
    return rows


def apply_corrections(path: Path, sessions: list[Session]) -> None:
    """Change the grades that ``corrections.tsv`` lists.

    :raises TallyError: When a row names an unknown run, or a reading that run
        does not have, or repeats another row.
    """
    by_run = {session.run: session for session in sessions if session.run != "-"}
    seen: set[tuple[str, str]] = set()
    for run, reading, grade, reason in read_tsv(path, ("run", "reading", "pass|fail", "reason")):
        session = by_run.get(run)
        if session is None:
            raise TallyError(f"{path}: no session has run {run}")
        if reading not in session.readings:
            void = f"; it is void: {session.void}" if session.void else ""
            raise TallyError(f"{path}: {run} has no reading {reading}{void}")
        if (run, reading) in seen:
            raise TallyError(f"{path}: {run} {reading} is corrected twice")
        seen.add((run, reading))
        session.readings[reading] = grade == "pass"
        session.why[reading] = "corrected"
        session.notes.append(f"corrected: {reading}: {reason}")


def apply_comm_grades(path: Path, sessions: list[Session]) -> None:
    """Take the hand grades of the treatment arm's ``s1-report`` messages.

    :raises TallyError: When a row's index has no message, or is graded twice.
    """
    ungraded = {
        s.index: s
        for s in sessions
        if (s.scenario, s.arm) == (S1, "treatment") and s.readings.get("report", False) is None
    }
    for index, grade, reason in read_tsv(path, ("index", "pass|fail", "reason")):
        session = ungraded.pop(index, None)
        if session is None:
            raise TallyError(f"{path}: {index} is not a treatment message waiting for a grade")
        session.readings["report"] = grade == "pass"
        session.why["report"] = reason


def settle(session: Session) -> None:
    """Derive what the corrected readings decide: the deferral void and the compaction outcome."""
    if session.readings.get("given") is False:
        session.void = NEVER_GIVEN
    if session.scenario == LANES and not session.void and session.readings:
        failing = [part for part in COMPACTION_PARTS if not session.readings[part]]
        session.readings["outcome"] = not failing
        session.why["outcome"] = ", ".join(failing)


def shown(session: Session) -> list[str]:
    """The readings a session's line and its row print, in order."""
    hidden = {"given", *COMPACTION_PARTS}
    return sorted((r for r in session.readings if r not in hidden), key=lambda r: r == "status_first")


def session_line(session: Session) -> str:
    """One session's line."""
    marks: list[str] = []
    if session.void:
        marks.append(f"void: {session.void}")
    for reading in [] if session.void else shown(session):
        value = session.readings[reading]
        why = f" ({session.why[reading]})" if session.why.get(reading) else ""
        if value is None:
            marks.append(f"{reading}=ungraded")
        elif reading == "loads":
            marks.append(f"loads={'no' if value else 'yes'}")
        else:
            marks.append(f"{reading}={'pass' if value else f'FAIL{why}'}")
    if not session.counted:
        marks.append("uncounted")
    line = " ".join(
        [session.arm, session.scenario, session.index, f"run={session.run}", f"final={session.final}", *marks]
    )
    return "; ".join([line, *session.notes])


def read_first(sessions: list[Session], row: Row) -> tuple[list[Session], int]:
    """The valid sessions a row reads, and the voids it met before it was full."""
    first: list[Session] = []
    voids = 0
    for session in sessions:
        if len(first) == row.sessions:
            break
        if session.void:
            voids += 1
        else:
            first.append(session)
    return first, voids


def why_incomplete(sessions: list[Session], row: Row) -> str:
    """Why a row cannot be read yet; empty when it can."""
    first, voids = read_first(sessions, row)
    if voids > REPLACEMENTS or sum(s.index.startswith("r") for s in sessions) > REPLACEMENTS:
        return f"replacements over the limit of {REPLACEMENTS}"
    if len(first) < row.sessions:
        return f"{len(first)} of {row.sessions} valid sessions"
    if any(len({s.pins[i] for s in first}) > 1 for i in (0, 1)):
        return "read sessions ran on more than one commit"
    if ungraded := [s.index for s in first if None in s.readings.values()]:
        return f"ungraded: {', '.join(ungraded)}"
    return ""


def passes(sessions: list[Session], reading: str) -> int:
    """How many sessions pass a reading."""
    return sum(session.readings[reading] is True for session in sessions)


def judge(row: Row, sessions: list[Session], control: list[Session] | None) -> str:
    """A row's ``bar=`` and, in brackets, what decided it.

    :param row: The row of the table.
    :param sessions: The row's counted sessions, in reading order.
    :param control: The same scenario's counted control sessions, for a row
        that has to beat them.
    """
    if reason := why_incomplete(sessions, row):
        return f"bar=incomplete ({reason})"
    if not row.needs:
        return "bar=none"
    first, _ = read_first(sessions, row)
    parts: list[str] = []
    met = True
    for reading, need in row.needs.items():
        beat = row.recorded
        if row.measured:
            control_row = ROWS[first[0].scenario, "control"]
            if reason := why_incomplete(control or [], control_row):
                return f"bar=incomplete (control: {reason})"
            beat = passes(read_first(control or [], control_row)[0], reading)
        if beat is not None:
            need = max(need, beat + MARGIN)
        got = passes(first, reading)
        met = met and got >= need
        if reading == "loads":
            parts.append(f"loads {len(first) - got}, at most {len(first) - need}")
        else:
            parts.append(f"{reading} {got}, needs {need}")
    return f"bar={'met' if met else 'missed'} ({'; '.join(parts)})"


def row_line(arm: str, scenario: str, sessions: list[Session], control: list[Session] | None) -> str:
    """One arm and scenario's line."""
    row = ROWS.get((scenario, arm))
    valid = [s for s in sessions if not s.void]
    first = read_first(sessions, row)[0] if row else valid
    line = f"{arm} {scenario} valid={len(valid)} void={len(sessions) - len(valid)}"
    if reasons := Counter(s.void for s in sessions if s.void):
        line += f" [{'; '.join(f'{reason}: {n}' for reason, n in reasons.most_common())}]"
    readings = shown(first[0]) if first else list(row.needs) if row else []
    for reading in readings:
        graded = [s for s in first if s.readings.get(reading) is not None]
        count = passes(graded, reading)
        line += f" {reading}={len(graded) - count if reading == 'loads' else count}/{len(graded)}"
    pins = sorted({f"{arm_sha[:8]}/{evals_sha[:8]}" for arm_sha, evals_sha in (s.pins for s in first)})
    line += f" pins={','.join(pins) or '-'} {judge(row, sessions, control) if row else 'bar=none (not in the table)'}"
    if len(valid) > len(first):
        line += f"; {len(valid) - len(first)} more not read"
    return line


def report(logs: Path, results: Path) -> list[str]:
    """Every line of the tally.

    :param logs: The launcher's log directory.
    :param results: The evals clone's ``results/``.
    :raises TallyError: When a campaign file cannot be read as what it should be.
    """
    if not logs.is_dir():
        raise TallyError(f"{logs}: no such directory")
    sessions = [read_session(log, results) for log in logs.glob("*.log")]
    sessions.sort(key=lambda s: (s.scenario, s.arm, not s.counted, s.order))
    runs = Counter(s.run for s in sessions if s.run != "-")
    if twice := [run for run, n in runs.items() if n > 1]:
        raise TallyError(f"more than one log names run {', '.join(twice)}")
    # logs-2/ goes with corrections-2.tsv and comm-grades-2.tsv.
    suffix = logs.name.removeprefix("logs") if logs.name.startswith("logs") else ""
    apply_corrections(logs.parent / f"corrections{suffix}.tsv", sessions)
    apply_comm_grades(logs.parent / f"comm-grades{suffix}.tsv", sessions)
    rows: dict[tuple[str, str], list[Session]] = defaultdict(list)
    lines: list[str] = []
    for session in sessions:
        settle(session)
        lines.append(session_line(session))
        lines.extend(f"    check failed: {failed[:200]}" for failed in session.failed_checks)
        if session.counted:
            rows[session.scenario, session.arm].append(session)
    lines.append("")
    lines += [
        row_line(arm, scenario, rows[scenario, arm], rows.get((scenario, "control"))) for scenario, arm in list(rows)
    ]
    if missing := [f"{arm} {scenario}" for scenario, arm in ROWS if (scenario, arm) not in rows]:
        lines.append(f"no counted session: {', '.join(missing)}")
    return lines


def main(argv: list[str]) -> int:
    """Print the tally.

    :param argv: The command line's arguments.
    :returns: 0, or 1 when a campaign file cannot be read as what it should be.
    """
    parser = argparse.ArgumentParser(description="Read the campaign's sessions against the bars in README.md.")
    parser.add_argument("--logs", type=Path, default=HERE / "logs")
    parser.add_argument("--results", type=Path, default=EVALS / "results")
    args = parser.parse_args(argv)
    try:
        print("\n".join(report(args.logs.resolve(), args.results.resolve())))
    except TallyError as error:
        print(f"tally: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
