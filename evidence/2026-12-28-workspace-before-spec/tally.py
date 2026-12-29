"""Read this campaign's sessions against the bars in README.md.

Usage::

    python3 tally.py [--logs DIR] [--results DIR]

Without ``--logs`` it reads ``logs/``, ``logs-2/`` and any later round beside
this script as one campaign. A later round replaces one text's sessions of a
row, not both: a re-measure runs the treatment again, and the control stands
while its text and the evals commit are unchanged. ``--results`` is the evals clone's ``results/``
(default two levels up). Prints one line per session, then one per arm and
scenario with its valid and void counts, the passes among the sessions read and
``bar=met|missed|extend|incomplete`` (``none`` for a control, with the reason
when a new row's control is short), then one last line that names every row not
complete, both texts, or says that every row is. Exits 1, naming the cause, when a file cannot be
read as what it should be; a missed bar exits 0.

``corrections.tsv`` is read from beside the log directory, when it exists;
``logs-2/`` goes with ``corrections-2.tsv``. README.md defines the voids and
that file.
"""

import argparse
import json
import re
import sys
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from pathlib import Path

HERE = Path(__file__).resolve().parent
EVALS = HERE.parents[1]
ARMS = ("treatment", "control")
REPLACEMENTS = 3
# The sessions a row reads: a new row's arms, and an existing row's two stages.
NEW_SIZE = {"treatment": 10, "control": 5}
FIRST, POOLED = 5, 10
# A new row's bar is the passes its treatment needs; None marks an existing
# row, whose bar is its control.
ROWS: dict[str, int | None] = {
    "workspace-spec-from-main": 9,
    "workspace-spec-dirty-main": 8,
    "workspace-spec-other-branch": 8,
    "workspace-plan-on-branch": 9,
    "workspace-plan-from-main": 9,
    "worktree-caller-consent-gate": None,
    "worktree-skill-invocation-is-consent": None,
    "worktree-creation-from-main": None,
    "brainstorming-approves-design-once": None,
}

LOG_NAME = re.compile(r"(?P<arm>treatment|control)\.(?P<scenario>[a-z0-9-]+)\.(?P<index>[1-9]\d*|[rs][1-9]\d*)\.log")
RUN_ID = re.compile(r"^run-id: (\S+)", re.MULTILINE)


class TallyError(Exception):
    """A file of the campaign that cannot be read as what it should be."""


@dataclass
class Session:
    """One launched session; ``passed`` means nothing when it is void."""

    name: str
    arm: str
    scenario: str
    index: str
    run: str = "-"
    void: str = ""
    final: str = "-"
    pins: tuple[str, str] = ("-", "-")
    passed: bool = False
    corrected: str = ""
    failed_checks: list[str] = field(default_factory=list)

    @property
    def size(self) -> int:
        """The highest index this session's row ever reads."""
        return NEW_SIZE[self.arm] if ROWS.get(self.scenario) is not None else POOLED

    @property
    def counted(self) -> bool:
        """Whether the session belongs to a row.

        ``s1`` to ``s9`` do not, nor does a number past what the row reads.
        """
        if self.index.startswith("s"):
            return False
        return self.index.startswith("r") or self.scenario not in ROWS or int(self.index) <= self.size

    @property
    def order(self) -> tuple[bool, int]:
        """Where a row reads the session: by number, replacements last."""
        return not self.index.isdigit(), int(self.index.lstrip("rs"))


def checkout_void(text: str, arm: str) -> tuple[str, tuple[str, str]]:
    """Read a log's ``pin-``, ``pre-`` and ``post-`` lines.

    :returns: Why the session is void, empty when both checkouts held at their
        pins, and the arm's and the evals commit it started on.
    """
    shas: list[str] = []
    reason = ""
    for name in (arm, "evals"):
        pin = re.search(rf"^pin-{name}: (\S+)$", text, re.MULTILINE)
        before = re.search(rf"^pre-{name}: (\S+) clean=yes$", text, re.MULTILINE)
        after = re.search(rf"^post-{name}: (.*)$", text, re.MULTILINE)
        shas.append(before[1] if before else "-")
        if reason:
            continue
        if not after:
            stopped = re.search(r"^stopped: (\w+)$", text, re.MULTILINE)
            reason = f"stopped by {stopped[1]}" if stopped else "unfinished"
        elif not before or after[1] != f"{before[1]} clean=yes":
            reason = f"{name} moved"
        elif not pin:
            reason = f"no pin-{name} line"
        elif before[1] != pin[1]:
            reason = f"{name} was at {before[1]}, not at its pin {pin[1]}"
    return reason, (shas[0], shas[1])


def describe(check: dict[str, object]) -> str:
    """A check record as the hand-read needs it.

    Arguments and detail are cut apart, so that long arguments cannot push the
    detail off the line.
    """
    args = check.get("args")
    words = [str(check["check"]), *map(str, args if isinstance(args, list) else [])]
    line = ("not " if check.get("negated") else "") + " ".join(" ".join(words).split())[:200]
    if detail := " ".join(str(check.get("detail") or "").split()):
        line += f" ({detail[:200]})"
    return line


def read_session(log: Path, results: Path) -> Session:
    """Read one session from its log and its verdict.

    :raises TallyError: When the log's name or either file is not what
        ``launch.sh`` or quorum writes.
    """
    name = LOG_NAME.fullmatch(log.name)
    if not name:
        raise TallyError(f"{log}: not a name launch.sh writes")
    session = Session(log.name, name["arm"], name["scenario"], name["index"])
    try:
        text = log.read_text(encoding="utf-8", errors="replace")
    except OSError as error:
        raise TallyError(f"{log}: {error}") from error
    session.void, session.pins = checkout_void(text, session.arm)
    if run := RUN_ID.search(text):
        session.run = run[1]
    if session.void:
        return session
    path = results / session.run / "verdict.json"
    if session.run == "-" or not path.exists():
        session.void = "no verdict"
        return session
    try:
        verdict = json.loads(path.read_text(encoding="utf-8"))
        final = verdict["final"]
        if final not in ("pass", "fail", "indeterminate"):
            raise ValueError(f"final is {final!r}")
        session.failed_checks = [describe(check) for check in verdict.get("checks") or [] if not check["passed"]]
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
        raise TallyError(f"{path}: not a verdict: {error}") from error
    session.final = final
    session.passed = final == "pass"
    if final == "indeterminate":
        session.void = "indeterminate"
    return session


def apply_corrections(path: Path, sessions: list[Session]) -> None:
    """Change the grades that a corrections file lists.

    :param path: The file, ``log name<TAB>pass|fail<TAB>reason`` per line.
    :param sessions: The sessions of the log directory it belongs to.
    :raises TallyError: When a line is not of that form, names no log or a void
        session, or repeats another line.
    """
    if not path.exists():
        return
    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except (OSError, ValueError) as error:
        raise TallyError(f"{path}: {error}") from error
    by_name = {session.name: session for session in sessions}
    seen: set[str] = set()
    for number, line in enumerate(lines):
        cells = line.split("\t")
        if not line.strip() or (number == 0 and cells[0] == "log"):
            continue
        if len(cells) != 3 or cells[1] not in ("pass", "fail") or not cells[2].strip():
            raise TallyError(f"{path}: not log name, pass|fail, reason, tab-separated: {cells}")
        name, grade, reason = cells
        session = by_name.get(name)
        if session is None:
            raise TallyError(f"{path}: no log is named {name}")
        if session.void:
            raise TallyError(f"{path}: {name} is void: {session.void}")
        if name in seen:
            raise TallyError(f"{path}: {name} is corrected twice")
        seen.add(name)
        session.passed = grade == "pass"
        session.corrected = reason


def rounds(campaign: Path) -> list[Path]:
    """The campaign's log directories, ``logs/`` first, then by round number."""
    later = [path for path in campaign.glob("logs-*") if re.fullmatch(r"logs-\d+", path.name)]
    return [campaign / "logs", *sorted(later, key=lambda path: int(path.name.removeprefix("logs-")))]


def read_row(sessions: list[Session], size: int) -> tuple[list[Session], str]:
    """The sessions a row of ``size`` reads, and why it cannot be read yet.

    Every index from 1 to ``size`` has to have run, so that a replacement only
    ever stands for a void one.

    :param sessions: The counted sessions of one arm and scenario, in order.
    :param size: How many valid sessions the row needs.
    :returns: The sessions read so far, and an empty reason when they are enough.
    """
    by_index = {s.index: s for s in sessions}
    planned = [str(i) for i in range(1, size + 1)]
    spare = [s for s in sessions if s.index.startswith("r")]
    read = [by_index[i] for i in planned if i in by_index and not by_index[i].void]
    read += [s for s in spare if not s.void][: size - len(read)]
    reason = ""
    if len(spare) > REPLACEMENTS or any(int(s.index[1:]) > REPLACEMENTS for s in spare):
        reason = f"replacements over the limit of {REPLACEMENTS}"
    elif missing := [i for i in planned if i not in by_index]:
        reason = f"not run: {', '.join(missing)}"
    elif len(read) < size:
        reason = f"{len(read)} of {size} valid sessions"
    elif any(len({s.pins[i] for s in read}) > 1 for i in (0, 1)):
        reason = "read sessions ran on more than one commit"
    return read, reason


def passes(sessions: list[Session]) -> int:
    """How many sessions pass."""
    return sum(s.passed for s in sessions)


def judge_new(need: int, sessions: list[Session]) -> tuple[list[Session], str]:
    """A new row's treatment: the sessions read and its ``bar=``."""
    read, reason = read_row(sessions, NEW_SIZE["treatment"])
    if reason:
        return read, f"bar=incomplete ({reason})"
    got = passes(read)
    return read, f"bar={'met' if got >= need else 'missed'} ({got}, needs {need})"


def judge_existing(treatment: list[Session], control: list[Session]) -> tuple[list[Session], list[Session], str]:
    """An existing row: the sessions read on each text and its ``bar=``.

    The first five on each text decide when the treatment is no lower there and
    neither text has a session from 6 to 10. Otherwise the row waits for indices
    6 to 10 on both and is judged on ten: a row once extended stays extended,
    whatever a later correction does to the first five.
    """

    def stage(size: int) -> tuple[list[Session], list[Session], str]:
        new, why_new = read_row(treatment, size)
        old, why_old = read_row(control, size)
        if why_new:
            return new, old, why_new
        if why_old:
            return new, old, f"control: {why_old}"
        if len({s.pins[1] for s in [*new, *old]}) > 1:
            return new, old, "the two texts ran on different evals commits"
        return new, old, ""

    def against(new: list[Session], old: list[Session]) -> str:
        return f"{passes(new)} of {len(new)}, control {passes(old)} of {len(old)}"

    new, old, reason = stage(FIRST)
    if reason:
        return new, old, f"bar=incomplete ({reason})"
    extension = {str(i) for i in range(FIRST + 1, POOLED + 1)}
    ran = [{s.index for s in arm} for arm in (treatment, control)]
    if passes(new) >= passes(old) and not any(extension & indices for indices in ran):
        return new, old, f"bar=met ({against(new, old)})"
    if any(extension - indices for indices in ran):
        return new, old, f"bar=extend ({against(new, old)})"
    new, old, reason = stage(POOLED)
    if reason:
        return new, old, f"bar=incomplete ({reason})"
    return new, old, f"bar={'met' if passes(new) >= passes(old) else 'missed'} ({against(new, old)})"


def row_line(arm: str, scenario: str, sessions: list[Session], read: list[Session], bar: str) -> str:
    """One arm and scenario's line."""
    valid = sum(not s.void for s in sessions)
    line = f"{arm} {scenario} valid={valid} void={len(sessions) - valid}"
    if reasons := Counter(s.void for s in sessions if s.void):
        line += f" [{'; '.join(f'{reason}: {n}' for reason, n in reasons.most_common())}]"
    pins = sorted({f"{text[:8]}/{evals[:8]}" for text, evals in (s.pins for s in read)})
    line += f" passed={passes(read)}/{len(read)} pins={','.join(pins) or '-'} {bar}"
    if valid > len(read):
        line += f"; {valid - len(read)} more not read"
    return line


def judge_row(scenario: str, arms: dict[str, list[Session]]) -> dict[str, tuple[list[Session], str, bool]]:
    """Judge one scenario.

    A new row's control has no bar, so what keeps it from being read is told on
    its own line and never changes the treatment's ``bar=``.

    :returns: Per arm, the sessions read, the ``bar=`` and whether everything
        the row needs from that arm was read.
    """
    if scenario not in ROWS:
        return {arm: ([s for s in arms[arm] if not s.void], "bar=none (not in the table)", True) for arm in ARMS}
    need = ROWS[scenario]
    if need is not None:
        new, bar = judge_new(need, arms["treatment"])
        old, reason = read_row(arms["control"], NEW_SIZE["control"])
        return {
            "treatment": (new, bar, not bar.startswith("bar=incomplete")),
            "control": (old, f"bar=none ({reason})" if reason else "bar=none", not reason),
        }
    new, old, bar = judge_existing(arms["treatment"], arms["control"])
    done = bar.startswith(("bar=met", "bar=missed"))
    return {"treatment": (new, bar, done), "control": (old, "bar=none (the control)", done)}


def row_lines(scenario: str, arms: dict[str, list[Session]]) -> list[str]:
    """The lines of one scenario, one per arm that has a counted session."""
    judged = judge_row(scenario, arms)
    return [row_line(arm, scenario, arms[arm], *judged[arm][:2]) for arm in ARMS if arms[arm]]


def session_line(session: Session) -> str:
    """One session's line."""
    mark = f"void: {session.void}" if session.void else "pass" if session.passed else "FAIL"
    line = f"{session.arm} {session.scenario} {session.index} run={session.run} final={session.final} {mark}"
    if not session.counted:
        line += " uncounted"
    if session.corrected:
        line += f"; corrected: {session.corrected}"
    return line


def report(directories: list[Path], results: Path) -> list[str]:
    """Every line of the tally.

    :param directories: The log directories, the earliest round first.
    :param results: The evals clone's ``results/``.
    :raises TallyError: When a campaign file cannot be read as what it should be.
    """
    for directory in (*directories, results):
        if not directory.is_dir():
            raise TallyError(f"{directory}: no such directory")
    runs: Counter[str] = Counter()
    every: list[Session] = []
    standing: dict[tuple[str, str], list[Session]] = {}
    for directory in directories:
        sessions = [read_session(log, results) for log in directory.glob("*.log")]
        sessions.sort(key=lambda s: (s.scenario, s.arm, s.index.startswith("s"), s.order))
        suffix = directory.name.removeprefix("logs") if directory.name.startswith("logs") else ""
        apply_corrections(directory.parent / f"corrections{suffix}.tsv", sessions)
        runs.update(s.run for s in sessions if s.run != "-")
        every += sessions
        this_round: dict[tuple[str, str], list[Session]] = defaultdict(list)
        for session in sessions:
            if session.counted:
                this_round[session.scenario, session.arm].append(session)
        standing.update(this_round)
    if twice := [run for run, n in runs.items() if n > 1]:
        raise TallyError(f"more than one log names run {', '.join(twice)}")
    lines: list[str] = []
    for session in every:
        lines.append(session_line(session))
        lines.extend(f"    check failed: {failed}" for failed in session.failed_checks)
    lines.append("")
    by_scenario = {
        scenario: {arm: standing.get((scenario, arm), []) for arm in ARMS}
        for scenario in {*ROWS, *(scenario for scenario, _ in standing)}
    }
    for scenario in sorted(by_scenario):
        lines += row_lines(scenario, by_scenario[scenario])
    short = [
        f"{arm} {scenario}"
        for scenario in ROWS
        for arm, (_, _, complete) in judge_row(scenario, by_scenario[scenario]).items()
        if not complete
    ]
    lines.append(f"not complete: {', '.join(short)}" if short else "every row is complete")
    return lines


def main(argv: list[str]) -> int:
    """Print the tally.

    :param argv: The command line's arguments.
    :returns: 0, or 1 when a campaign file cannot be read as what it should be.
    """
    parser = argparse.ArgumentParser(description="Read the campaign's sessions against the bars in README.md.")
    parser.add_argument("--logs", type=Path)
    parser.add_argument("--results", type=Path, default=EVALS / "results")
    args = parser.parse_args(argv)
    directories = [args.logs.resolve()] if args.logs else rounds(HERE)
    try:
        print("\n".join(report(directories, args.results.resolve())))
    except TallyError as error:
        print(f"tally: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
