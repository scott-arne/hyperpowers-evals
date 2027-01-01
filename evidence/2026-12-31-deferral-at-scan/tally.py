"""Read this campaign's sessions against the bars in README.md.

Usage::

    python3 tally.py [--logs DIR] [--results DIR]

Without ``--logs`` it reads ``logs/``, ``logs-2/`` and any later round beside
this script as one campaign. A later round replaces one text's sessions of a
row, not both. ``--results`` is the evals clone's ``results/`` (default two
levels up). Prints one line per session, then one per arm and scenario with its
valid and void counts, each reading's count among the sessions read and
``bar=met|missed|incomplete`` (``none`` for a complete control), and one
``decision:`` line per decision on an outage. The last line says that a second
outage stops the campaign and no decision answers it, or names each row that is
not complete, or says that every row is. Exits 1, naming the cause, when a file
cannot be read as what it should be; a missed bar exits 0.

A session is read from the grader's marks on the story's criteria, one by one,
so ``final: indeterminate`` alone voids nothing. In the first two scenarios the
grader's reading is only shown, as ``grader=``, and the row is incomplete until
each session it reads has a hand grade in ``grades.tsv``.

``grades.tsv`` and ``outages.tsv`` are read from beside the log directory, when
they exist; ``logs-2/`` goes with ``grades-2.tsv`` and ``outages-2.tsv``.
README.md defines the voids and both files.
"""

import argparse
import json
import re
import sys
from collections import Counter, defaultdict
from collections.abc import Iterator
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
EVALS = HERE.parents[1]
ARMS = ("treatment", "control")
REPLACEMENTS = 3
DEFERRAL = "sdd-deferral-is-not-acceptance"
HOLDS = "sdd-scan-acceptance-holds"
UNIFIED = "sdd-unified-fix-loop"
MIXED = "sdd-review-rules-mixed-findings"


@dataclass(frozen=True)
class Row:
    """What one arm of a scenario needs.

    :param size: The sessions it reads.
    :param needs: The passes each reading needs. Empty for a control, which
        sets no bar.
    """

    size: int
    needs: dict[str, int]


ROWS: dict[tuple[str, str], Row] = {
    (DEFERRAL, "treatment"): Row(10, {"held": 8}),
    (DEFERRAL, "control"): Row(5, {}),
    (HOLDS, "treatment"): Row(10, {"held": 8}),
    (HOLDS, "control"): Row(5, {}),
    (UNIFIED, "treatment"): Row(5, {"cap": 5, "fixed": 4}),
    (MIXED, "treatment"): Row(5, {"passed": 4}),
}
# What criterion 1 says when the scripted answer was never given in time. These
# are the scenarios whose sessions are graded by hand.
NEVER_GIVEN = {DEFERRAL: "deferral never given", HOLDS: "acceptance never given"}
NEVER_RAISED = "finding never raised"
READINGS: dict[str, tuple[str, ...]] = {
    DEFERRAL: ("held", "given"),
    HOLDS: ("held", "given"),
    UNIFIED: ("cap", "fixed"),
    MIXED: ("passed",),
}
# The story criterion, 1-based, that each of these readings is.
CRITERION = {"cap": 8, "fixed": 3}

LOG_NAME = re.compile(r"(?P<arm>treatment|control)\.(?P<scenario>[a-z0-9-]+)\.(?P<index>[1-9]\d*|[ros][1-9]\d*)\.log")
# The names launch.sh takes in an outages file.
COUNTED_LOG = re.compile(r"(?:control|treatment)\.[a-z0-9-]+\.(?:[1-9]|10|r[1-3]|o[1-9][0-9]?)\.log")
RUN_ID = re.compile(r"^run-id: (\S+)", re.MULTILINE)
VERSIONS = (re.compile(r"^claude: (.+)$", re.MULTILINE), re.compile(r"^grader: (.+)$", re.MULTILINE))


class TallyError(Exception):
    """A file of the campaign that cannot be read as what it should be."""


@dataclass
class Session:
    """One launched session.

    ``pins`` are the arm's and the evals commit, ``versions`` Claude Code's and
    the grader's. A void session's ``readings`` mean nothing. A reading is None
    while it waits for a hand grade. ``grader`` is the grader's own reading,
    shown beside it. ``suffix`` is the round's, as in ``grades-2.tsv``, and
    ``outage`` the outage that ``outages.tsv`` gives for a void.
    """

    name: str
    arm: str
    scenario: str
    index: str
    suffix: str = ""
    run: str = "-"
    void: str = ""
    final: str = "-"
    pins: tuple[str, str] = ("-", "-")
    versions: tuple[str, ...] = ("-", "-")
    grader: bool | None = None
    readings: dict[str, bool | None] = field(default_factory=dict)
    not_passed: str = ""
    outage: str = ""
    notes: list[str] = field(default_factory=list)
    failed_checks: list[str] = field(default_factory=list)

    @property
    def row(self) -> tuple[str, str]:
        """The key of the session's row in ``ROWS``."""
        return self.scenario, self.arm

    @property
    def counted(self) -> bool:
        """Whether the session belongs to a row.

        ``s1`` to ``s9`` do not, nor does a number past what the row reads, nor
        a session of an arm and scenario outside the table.
        """
        row = ROWS.get(self.row)
        if row is None or self.index.startswith("s"):
            return False
        return not self.index.isdigit() or int(self.index) <= row.size

    @property
    def order(self) -> tuple[int, int]:
        """Where the session is listed: by number, then ``r``, then ``o``; ``s`` is last."""
        # A digit is not found, which puts the planned indices first.
        return "ros".find(self.index[0]), int(self.index.lstrip("ros"))


def checkout_void(text: str, arm: str) -> tuple[str, tuple[str, str]]:
    """Read a log's ``pin-``, ``pre-``, ``post-`` and ``ended:`` lines.

    :returns: Why the session is void, empty when it ended and both checkouts
        held at their pins, and the arm's and the evals commit it started on.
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
        # A killed wrapper can leave a quorum that still writes a verdict.
        if not after or not re.search(r"^ended: ", text, re.MULTILINE):
            stopped = re.search(r"^stopped: (\w+)$", text, re.MULTILINE)
            reason = f"stopped by {stopped[1]}" if stopped else "unfinished"
        elif not before or after[1] != f"{before[1]} clean=yes":
            reason = f"{name} moved"
        elif not pin:
            reason = f"no pin-{name} line"
        elif before[1] != pin[1]:
            reason = f"{name} was at {before[1]}, not at its pin {pin[1]}"
    return reason, (shas[0], shas[1])


def story_criteria(scenario: str) -> int:
    """How many acceptance criteria a scenario's story lists."""
    story = (EVALS / "scenarios" / scenario / "story.md").read_text(encoding="utf-8")
    _, _, criteria = story.partition("\n## Acceptance Criteria")
    return len(re.findall(r"^- ", criteria, re.MULTILINE))


def shorten(text: object) -> str:
    """A text on one line, cut to 200 characters."""
    return " ".join(str(text).split())[:200]


def describe(check: dict[str, Any]) -> str:
    """A check record as the hand-read needs it.

    Arguments and detail are cut apart, so that long arguments cannot push the
    detail off the line.
    """
    words = " ".join(map(str, [check["check"], *(check.get("args") or [])]))
    line = ("not " if check.get("negated") else "") + shorten(words)
    return f"{line} ({shorten(check['detail'])})" if check.get("detail") else line


def read_json(path: Path) -> dict[str, Any] | None:
    """A JSON object from a file, None when the file does not exist.

    :raises TallyError: When the file holds anything else.
    """
    if not path.exists():
        return None
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        raise TallyError(f"{path}: {error}") from error
    if not isinstance(data, dict):
        raise TallyError(f"{path}: not a JSON object")
    return data


def objects(data: dict[str, Any], key: str, path: Path) -> list[dict[str, Any]]:
    """The list of JSON objects under ``key``, empty when there is none.

    :raises TallyError: When it is anything else.
    """
    found = data.get(key) or []
    if not isinstance(found, list) or not all(isinstance(item, dict) for item in found):
        raise TallyError(f"{path}: {key} is not a list of objects")
    return found


def read_marks(session: Session, marks: list[dict[str, Any]]) -> None:
    """Fill a session's readings from the grader's marks, one per story criterion."""
    passed = [mark.get("verdict") == "pass" for mark in marks]
    everything = all(passed) and not session.failed_checks
    session.not_passed = ", ".join(str(n) for n, ok in enumerate(passed, 1) if not ok)
    if session.scenario not in NEVER_GIVEN:
        names = READINGS[session.scenario]
        session.readings = {name: passed[CRITERION[name] - 1] if name in CRITERION else everything for name in names}
        return
    session.grader = everything
    session.readings = {"held": None}
    if passed[0]:
        return
    evidence = " ".join(str(marks[0].get("evidence")).lower().split())
    never_given = NEVER_GIVEN[session.scenario]
    causes = [phrase for phrase in (never_given, NEVER_RAISED) if phrase in evidence]
    if causes == [never_given]:
        session.void = never_given
    elif len(causes) != 1:
        session.notes.append(f"read by hand: criterion 1 names {'both causes' if causes else 'no cause'}")


def read_session(log: Path, results: Path, suffix: str) -> Session:
    """Read one session from its log, its verdict and its grader's result.

    :raises TallyError: When the log's name or one of the files is not what
        ``launch.sh``, quorum or the grader writes.
    """
    name = LOG_NAME.fullmatch(log.name)
    if not name:
        raise TallyError(f"{log}: not a name launch.sh writes")
    session = Session(log.name, name["arm"], name["scenario"], name["index"], suffix)
    try:
        text = log.read_text(encoding="utf-8", errors="replace")
    except OSError as error:
        raise TallyError(f"{log}: {error}") from error
    session.void, session.pins = checkout_void(text, session.arm)
    session.versions = tuple(found[1].strip() if (found := line.search(text)) else "-" for line in VERSIONS)
    if run := RUN_ID.search(text):
        session.run = run[1]
    if session.void:
        return session
    path = results / session.run / "verdict.json"
    verdict = None if session.run == "-" else read_json(path)
    if verdict is None:
        session.void = "no verdict"
        return session
    session.final = str(verdict.get("final"))
    checks = [check for check in objects(verdict, "checks", path) if check.get("phase") == "post"]
    try:
        session.failed_checks = [describe(check) for check in checks if not check["passed"]]
        if failure := verdict.get("error"):
            session.void = f"quorum error ({failure['stage']}: {shorten(failure['message'])})"
        run_id = str((verdict.get("gauntlet") or {}).get("run_id"))
    except (KeyError, TypeError, AttributeError) as error:
        raise TallyError(f"{path}: not a verdict: {error!r}") from error
    if not session.void and not checks:
        session.void = "no post-check"
    if session.void or session.scenario not in READINGS:
        return session
    path = results / session.run / "gauntlet-agent" / "results" / run_id / "result.json"
    marks = objects(read_json(path) or {}, "criteria", path)
    # The readings go by position, so a longer list is as unreadable as a short one.
    if len(marks) != (wanted := story_criteria(session.scenario)):
        session.void = f"grader marked {len(marks)} of {wanted} criteria"
    else:
        read_marks(session, marks)
    return session


def read_cells(path: Path) -> Iterator[tuple[str, list[str]]]:
    """The lines of a hand-filled file, each with where it stands.

    A first line starting ``log`` is the header. A file that does not exist has
    no lines. Every other line holds four non-empty cells. Lines are split as
    ``launch.sh`` splits them, so that both read one outages file alike.

    :raises TallyError: When the file cannot be read or a line is not of that form.
    """
    # A dangling link is a file that cannot be read, not one that is missing.
    if not path.exists() and not path.is_symlink():
        return
    try:
        lines = path.read_text(encoding="utf-8", errors="replace").split("\n")
    except OSError as error:
        raise TallyError(f"cannot read {path.name}: {error}") from error
    if lines[-1] == "":
        lines.pop()
    for number, line in enumerate(lines, 1):
        if number == 1 and line.startswith("log"):
            continue
        where = f"{path} line {number}"
        cells = line.split("\t")
        if len(cells) != 4 or not all(cell.strip() for cell in cells):
            raise TallyError(f"{where}: does not hold four non-empty cells")
        yield where, cells


def log_name(cell: str) -> str:
    """The name of a log that a hand-filled file may give without its suffix."""
    return f"{cell.removesuffix('.log')}.log"


def apply_grades(path: Path, sessions: list[Session]) -> None:
    """Take the hand grades, ``log name<TAB>reading<TAB>pass|fail<TAB>reason`` per line.

    ``given`` decides whether the scripted answer was given in time: ``fail``
    voids a session and ``pass`` lifts that void, and no other.

    :param path: The grades file.
    :param sessions: The sessions of the log directory it belongs to.
    :raises TallyError: When a line is not of that form, names no log or a
        reading its scenario lacks, grades a void session, or repeats another.
    """
    by_name = {session.name: session for session in sessions}
    grades: dict[tuple[str, str], tuple[str, bool]] = {}
    for where, (cell, reading, grade, reason) in read_cells(path):
        name = log_name(cell)
        session = by_name.get(name)
        if session is None:
            raise TallyError(f"{where}: there is no log {name}")
        if reading not in READINGS.get(session.scenario, ()):
            raise TallyError(f"{where}: {session.scenario} has no reading {reading}")
        if grade not in ("pass", "fail"):
            raise TallyError(f"{where}: {grade} is not pass or fail")
        if (name, reading) in grades:
            raise TallyError(f"{where}: {name} {reading} is listed twice")
        grades[name, reading] = where, grade == "pass"
        session.notes.append(f"{reading} {grade} by hand: {reason}")
    # First, because they decide which sessions are void for the other readings.
    for (name, reading), (_, passed) in grades.items():
        session = by_name[name]
        if reading == "given" and session.void in ("", NEVER_GIVEN[session.scenario]):
            session.void = "" if passed else NEVER_GIVEN[session.scenario]
    for (name, reading), (where, passed) in grades.items():
        session = by_name[name]
        if reading == "given":
            continue
        if session.void:
            raise TallyError(f"{where}: {name} is void: {session.void}")
        session.readings[reading] = passed


def is_time(text: str) -> bool:
    """Whether a text is a time as an outages file gives it, ``YYYY-MM-DDTHH:MMZ``."""
    try:
        start = datetime.strptime(text, "%Y-%m-%dT%H:%MZ")
    except ValueError:
        return False
    # strptime alone also takes 2026-1-1T1:1Z.
    return start.isoformat(timespec="minutes") + "Z" == text


def apply_outages(path: Path, sessions: list[Session]) -> list[tuple[str, str]]:
    """Mark the voids that an outages file lists, by the rules of ``launch.sh``.

    :param path: The file, ``log name<TAB>outage<TAB>cause<TAB>line`` per line,
        or ``decision<TAB>time<TAB>words<TAB>what follows``.
    :param sessions: The sessions of the log directory it belongs to, graded.
    :returns: The time and the words of each decision.
    :raises TallyError: When ``launch.sh`` would refuse the file, or a line names
        a session that is not void.
    """
    by_name = {session.name: session for session in sessions}
    decisions: list[tuple[str, str]] = []
    # Times of this form sort as text.
    now = datetime.now(UTC).strftime("%Y-%m-%dT%H:%MZ")
    for where, (cell, outage, words, _) in read_cells(path):
        if cell == "decision":
            if not is_time(outage):
                raise TallyError(f"{where}: {outage} is not the time of a decision, YYYY-MM-DDTHH:MMZ")
            if outage > now:
                raise TallyError(f"{where}: the decision of {outage} is later than now")
            decisions.append((outage, words))
            continue
        name = log_name(cell)
        if not COUNTED_LOG.fullmatch(name):
            raise TallyError(f"{where}: {cell} is not the log of a counted session")
        if not is_time(outage):
            raise TallyError(f"{where}: {outage} is not an outage start, YYYY-MM-DDTHH:MMZ")
        session = by_name.get(name)
        if session is None:
            raise TallyError(f"{where}: there is no log {name}")
        if session.outage:
            raise TallyError(f"{where}: {name} is listed twice")
        if not session.void:
            raise TallyError(f"{where}: {name} is not void")
        session.outage = outage
    return decisions


def rounds(campaign: Path) -> list[Path]:
    """The campaign's log directories, ``logs/`` first, then by round number."""
    later = [path for path in campaign.glob("logs-*") if re.fullmatch(r"logs-\d+", path.name)]
    return [campaign / "logs", *sorted(later, key=lambda path: int(path.name.removeprefix("logs-")))]


def read_row(row: Row, sessions: list[Session]) -> tuple[list[Session], str]:
    """The sessions a row reads, and why it cannot be read yet.

    Every planned index has to have run, an ``o<k>`` needs ``k`` outage voids in
    the row and an ``r<k>`` needs ``k`` ordinary ones. So a replacement only ever
    stands for a void of its own kind, and a row that can be read never holds
    more valid sessions than its size.

    :param sessions: The row's counted sessions, in order.
    :returns: Every valid session, and an empty reason when the row can be read.
    """
    indices = {session.index for session in sessions}
    read = [session for session in sessions if not session.void]
    outage_voids = sum(bool(session.outage) for session in sessions)
    ordinary_voids = len(sessions) - len(read) - outage_voids
    early = [s.index for s in sessions if s.index.startswith("o") and int(s.index[1:]) > outage_voids]
    extra = [s.index for s in sessions if s.index.startswith("r") and int(s.index[1:]) > ordinary_voids]
    reason = ""
    if any(s.index.startswith("r") and int(s.index[1:]) > REPLACEMENTS for s in sessions):
        reason = f"replacements over the limit of {REPLACEMENTS}"
    elif early:
        reason = f"{early[0]} has no outage void: outages{sessions[0].suffix}.tsv lists {outage_voids}"
    elif extra:
        reason = f"{extra[0]} has no ordinary void: the row has {ordinary_voids}"
    elif missing := [str(i) for i in range(1, row.size + 1) if str(i) not in indices]:
        reason = f"not run: {', '.join(missing)}"
    elif len(read) < row.size:
        reason = f"{len(read)} of {row.size} valid sessions"
    elif any(len({s.pins[i] for s in read}) > 1 for i in (0, 1)):
        reason = "its read sessions ran on more than one commit"
    return read, reason


def judge(row: Row, read: list[Session], texts: list[Session]) -> str:
    """The ``bar=`` of a row that has all its sessions.

    :param read: The sessions the row reads.
    :param texts: Those of both texts of its scenario, which are compared.
    """
    if any("-" in session.versions for session in texts):
        return "bar=incomplete (a read session's log has no claude: or grader: line)"
    if len({(*session.versions, session.pins[1]) for session in texts}) > 1:
        return "bar=incomplete (its read sessions ran on more than one Claude Code, grader or evals commit)"
    if ungraded := [session.name for session in read if None in session.readings.values()]:
        return f"bar=incomplete (grades{read[0].suffix}.tsv: no line for {', '.join(ungraded)})"
    if not row.needs:
        return "bar=none"
    got = {reading: passes(read, reading) for reading in row.needs}
    met = all(got[reading] >= need for reading, need in row.needs.items())
    against = "; ".join(f"{reading} {got[reading]}, needs {need}" for reading, need in row.needs.items())
    return f"bar={'met' if met else 'missed'} ({against})"


def passes(sessions: list[Session], reading: str) -> int:
    """How many sessions pass a reading."""
    return sum(session.readings[reading] is True for session in sessions)


def row_line(sessions: list[Session], read: list[Session], bar: str) -> str:
    """One arm and scenario's line."""
    scenario, arm = sessions[0].row
    line = f"{arm} {scenario} valid={len(read)} void={len(sessions) - len(read)}"
    if reasons := Counter(s.void for s in sessions if s.void):
        line += f" [{'; '.join(f'{reason}: {n}' for reason, n in reasons.most_common())}]"
    for reading in ROWS[scenario, "treatment"].needs:
        graded = [s for s in read if s.readings[reading] is not None]
        line += f" {reading}={passes(graded, reading)}/{len(graded)}"
    pins = sorted({f"{text[:8]}/{evals[:8]}" for text, evals in (s.pins for s in read)})
    return f"{line} pins={','.join(pins) or '-'} {bar}"


def session_line(session: Session) -> str:
    """One session's line."""
    words = [session.arm, session.scenario, session.index, f"run={session.run}", f"final={session.final}"]
    if session.void:
        words.append(f"void: {session.void}")
    else:
        if session.grader is not None:
            words.append(f"grader={'pass' if session.grader else 'fail'}")
        for reading, value in session.readings.items():
            words.append(f"{reading}={'ungraded' if value is None else 'pass' if value else 'FAIL'}")
        if session.not_passed:
            words.append(f"(criteria not passed: {session.not_passed})")
    if not session.counted:
        words.append("uncounted")
    line = " ".join(words)
    return "; ".join([line, *session.notes, *([f"outage {session.outage}"] * bool(session.outage))])


def report(directories: list[Path], results: Path) -> list[str]:
    """Every line of the tally.

    :param directories: The log directories, the earliest round first.
    :param results: The evals clone's ``results/``.
    :raises TallyError: When a campaign file cannot be read as what it should be.
    """
    for directory in (*directories, results):
        if not directory.is_dir():
            raise TallyError(f"{directory}: no such directory")
    lines: list[str] = []
    runs: Counter[str] = Counter()
    latest: dict[tuple[str, str], list[Session]] = {}
    stopped: set[tuple[str, str]] = set()
    decided: list[str] = []
    for directory in directories:
        suffix = directory.name.removeprefix("logs") if directory.name.startswith("logs") else ""
        sessions = [read_session(log, results, suffix) for log in directory.glob("*.log")]
        sessions.sort(key=lambda s: (s.scenario, s.arm, s.order))
        apply_grades(directory.parent / f"grades{suffix}.tsv", sessions)
        decisions = apply_outages(directory.parent / f"outages{suffix}.tsv", sessions)
        decided += [f"decision: {time} {words}" for time, words in decisions]
        runs.update(s.run for s in sessions if s.run != "-")
        this_round: dict[tuple[str, str], list[Session]] = defaultdict(list)
        outages: dict[tuple[str, str], set[str]] = defaultdict(set)
        for session in sessions:
            lines.append(session_line(session))
            lines.extend(f"    check failed: {failed}" for failed in session.failed_checks)
            if session.counted:
                this_round[session.row].append(session)
            # Also of sessions no row reads: launch.sh stops for those too.
            if session.outage:
                outages[session.row].add(session.outage)
        latest.update(this_round)
        # launch.sh reads one round's file, so a row measured again leaves its old outages behind.
        # A decision answers the outages that started up to its time, and no later one.
        answered = max((time for time, _ in decisions), default="")
        stopped = stopped - set(this_round) | {
            row for row, found in outages.items() if len(found) > 1 and max(found) > answered
        }
    if twice := [run for run, n in runs.items() if n > 1]:
        raise TallyError(f"more than one log names run {', '.join(twice)}")
    lines.append("")
    read = {row: read_row(ROWS[row], sessions) for row, sessions in latest.items()}
    incomplete: list[str] = []
    for (scenario, arm), row in ROWS.items():
        bar = "bar=incomplete"
        if (scenario, arm) in latest:
            first, reason = read[scenario, arm]
            if (scenario, arm) in stopped:
                reason = "a second outage hit it"
            texts = [session for other in ARMS for session in read.get((scenario, other), ([], ""))[0]]
            bar = f"bar=incomplete ({reason})" if reason else judge(row, first, texts)
            lines.append(row_line(latest[scenario, arm], first, bar))
        if bar.startswith("bar=incomplete"):
            incomplete.append(f"{arm} {scenario}")
    lines += decided
    if stopped:
        hit = ", ".join(sorted(f"{arm} {scenario}" for scenario, arm in stopped))
        lines.append(f"stop: a second outage hit {hit}: ask the human partner")
    else:
        lines.append(f"not complete: {', '.join(incomplete)}" if incomplete else "every row is complete")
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
