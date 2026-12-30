"""Read this campaign's sessions against the bars in README.md.

Usage::

    python3 tally.py [--logs DIR] [--results DIR]

Without ``--logs`` it reads ``logs/``, ``logs-2/`` and any later round beside
this script as one campaign. A later round replaces one text's sessions of a
row, not both: a re-measure runs the treatment again, and the control stays
while its text and the evals commit are unchanged. ``--results`` is the evals
clone's ``results/`` (default two levels up). Prints one line per session, then
one per arm and scenario with its valid and void counts, the passes among the
sessions read and ``bar=met|missed|extend|incomplete`` (``none`` for a control,
with the reason when a new row's control is short), then one last line that
names each text of a row that is not complete, or says that every row is.
Exits 1, naming the cause, when a file cannot be read as what it should be; a
missed bar exits 0.

The four rows whose bar is their control are held against the last campaign's
readings of the same text, which need no log here and are printed as
``standing``. They end for all four when a valid session of any of them ran on
another Claude Code or grader, and for one row when a control session of it from
1 to 5 has run.

``corrections.tsv`` and ``early.tsv`` are read from beside the log directory,
when they exist; ``logs-2/`` goes with ``corrections-2.tsv`` and
``early-2.tsv``. A row with a limit on early sessions prints ``early=`` and
``narrated=``, and is incomplete until each session it reads has a line in
``early.tsv``. Its bar counts ``early=`` alone, and says so when the two
counts together are over the limit. README.md defines the voids and both files.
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
# How a session settled the branch early: in a message or a question, in
# narration alone, or not at all.
EARLY_ANSWERS = ("yes", "narrated", "no")
ARMS = ("treatment", "control")
REPLACEMENTS = 3
# The two stages of an existing row: the sessions it reads on each text.
FIRST, POOLED = 5, 10
# The last campaign measured this campaign's control text. Each existing row
# passed 5 of 5 there, on these versions of Claude Code and the grader:
# evidence/2026-12-28-workspace-before-spec/README.md, "Results".
STANDING_PASSES = 5
STANDING_VERSIONS = ("2.1.357 (Claude Code)", "claude-opus-5-5")
STANDING_ENDED = "control: the standing readings are for Claude Code 2.1.357 and claude-opus-5-5"
MIXED_VERSIONS = "read sessions ran on more than one Claude Code or grader"


@dataclass(frozen=True)
class Row:
    """What one scenario needs.

    :param size: The treatment sessions it reads, on an existing row before an
        extension.
    :param need: The passes its treatment needs. None marks an existing row,
        whose bar is its control.
    :param control: The control sessions it reads, 0 when it has no control.
    :param early: How many treatment sessions may settle the branch early in a
        message or a question. None when the row has no such limit.
    :param standing: The passes that stand for the first ``FIRST`` control
        sessions while the standing control holds.
    """

    size: int
    need: int | None
    control: int
    early: int | None = None
    standing: int | None = None


ROWS = {
    "workspace-spec-other-branch": Row(20, 18, 0, early=1),
    "workspace-spec-dirty-main": Row(10, 8, 0),
    "workspace-spec-from-main": Row(10, 9, 0),
    "workspace-plan-from-main": Row(10, 9, 0),
    "workspace-plan-on-branch": Row(10, 9, 0),
    "workspace-execute-from-main": Row(10, 9, 5),
    "worktree-caller-consent-gate": Row(FIRST, None, FIRST, standing=STANDING_PASSES),
    "worktree-skill-invocation-is-consent": Row(FIRST, None, FIRST, standing=STANDING_PASSES),
    "worktree-creation-from-main": Row(FIRST, None, FIRST, standing=STANDING_PASSES),
    "brainstorming-approves-design-once": Row(FIRST, None, FIRST, standing=STANDING_PASSES),
}

LOG_NAME = re.compile(r"(?P<arm>treatment|control)\.(?P<scenario>[a-z0-9-]+)\.(?P<index>[1-9]\d*|[rs][1-9]\d*)\.log")
RUN_ID = re.compile(r"^run-id: (\S+)", re.MULTILINE)
VERSIONS = (re.compile(r"^claude: (.+)$", re.MULTILINE), re.compile(r"^grader: (.+)$", re.MULTILINE))


class TallyError(Exception):
    """A file of the campaign that cannot be read as what it should be."""


@dataclass
class Session:
    """One launched session; ``passed`` means nothing when it is void.

    ``versions`` are Claude Code's and the grader's. ``early`` is the answer in
    ``early_file``, None while that file has no line for the session.
    """

    name: str
    arm: str
    scenario: str
    index: str
    run: str = "-"
    void: str = ""
    final: str = "-"
    pins: tuple[str, str] = ("-", "-")
    versions: tuple[str, ...] = ("-", "-")
    passed: bool = False
    early: str | None = None
    early_file: str = "early.tsv"
    corrected: str = ""
    failed_checks: list[str] = field(default_factory=list)

    @property
    def size(self) -> int:
        """The highest index this session's row ever reads, 0 when it reads none."""
        row = ROWS[self.scenario]
        if row.need is None:
            return POOLED
        return row.size if self.arm == "treatment" else row.control

    @property
    def counted(self) -> bool:
        """Whether the session belongs to a row.

        ``s1`` to ``s9`` do not, nor does a number past what the row reads, nor
        a control session of a row without a control.
        """
        if self.index.startswith("s"):
            return False
        if self.scenario not in ROWS:
            return True
        return self.size > 0 if self.index.startswith("r") else int(self.index) <= self.size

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
    session.versions = tuple(found[1].strip() if (found := line.search(text)) else "-" for line in VERSIONS)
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


def read_table(path: Path) -> list[list[str]]:
    """The tab-separated lines of a hand-written file, without its header.

    A first line starting ``log`` is the header. A file that does not exist has
    no lines.

    :raises TallyError: When the file cannot be read.
    """
    if not path.exists():
        return []
    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except (OSError, ValueError) as error:
        raise TallyError(f"{path}: {error}") from error
    rows = [line.split("\t") for line in lines]
    if rows and rows[0][0] == "log":
        rows = rows[1:]
    return [cells for cells in rows if "".join(cells).strip()]


def apply_corrections(path: Path, sessions: list[Session]) -> None:
    """Change the grades that a corrections file lists.

    :param path: The file, ``log name<TAB>pass|fail<TAB>reason`` per line.
    :param sessions: The sessions of the log directory it belongs to.
    :raises TallyError: When a line is not of that form, names no log or a void
        session, or repeats another line.
    """
    by_name = {session.name: session for session in sessions}
    seen: set[str] = set()
    for cells in read_table(path):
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


def read_early(path: Path, sessions: list[Session]) -> dict[str, str]:
    """Read one round's hand-read of who settled the branch early.

    :param path: The file, ``log name<TAB>yes|narrated|no<TAB>sentence`` per
        line, with ``-`` for no sentence.
    :param sessions: The sessions of the log directory it belongs to.
    :returns: Per log name, one of ``EARLY_ANSWERS``.
    :raises TallyError: When a line is not of that form, repeats another line,
        or names anything but a counted, valid treatment session of a row that
        limits early sessions.
    """
    by_name = {session.name: session for session in sessions}
    early: dict[str, str] = {}
    for cells in read_table(path):
        if len(cells) != 3 or cells[1] not in EARLY_ANSWERS or not cells[2].strip():
            raise TallyError(f"{path}: not log name, yes|narrated|no, sentence or -, tab-separated: {cells}")
        name, answer, sentence = cells
        session = by_name.get(name)
        if session is None:
            raise TallyError(f"{path}: no log is named {name}")
        row = ROWS.get(session.scenario)
        if row is None or row.early is None or session.arm != "treatment" or not session.counted:
            raise TallyError(f"{path}: {name} is not counted in a row that limits early sessions")
        if session.void:
            raise TallyError(f"{path}: {name} is void: {session.void}")
        if name in early:
            raise TallyError(f"{path}: {name} has two lines")
        if answer != "no" and sentence.strip() == "-":
            raise TallyError(f"{path}: {name} says {answer} without a sentence")
        early[name] = answer
    return early


def rounds(campaign: Path) -> list[Path]:
    """The campaign's log directories, ``logs/`` first, then by round number."""
    later = [path for path in campaign.glob("logs-*") if re.fullmatch(r"logs-\d+", path.name)]
    return [campaign / "logs", *sorted(later, key=lambda path: int(path.name.removeprefix("logs-")))]


def read_row(sessions: list[Session], last: int, first: int = 1) -> tuple[list[Session], str]:
    """The sessions a row reads, and why it cannot be read yet.

    Every index from ``first`` to ``last`` has to have run, so that a
    replacement only ever stands for a void one.

    :param sessions: The counted sessions of one arm and scenario, in order.
    :param last: The last index the row needs.
    :param first: The first one, past 1 when readings stand for those before it.
    :returns: The sessions read so far, and an empty reason when they are enough.
    """
    by_index = {s.index: s for s in sessions}
    planned = [str(i) for i in range(first, last + 1)]
    size = len(planned)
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


def judge_new(row: Row, sessions: list[Session]) -> tuple[list[Session], str]:
    """A new row's treatment: the sessions read and its ``bar=``."""
    read, reason = read_row(sessions, row.size)
    if not reason and row.early is not None and (unread := [s for s in read if s.early is None]):
        reason = f"{unread[0].early_file}: no line for {', '.join(s.name for s in unread)}"
    if reason:
        return read, f"bar=incomplete ({reason})"
    got, need = passes(read), row.need or 0
    met, against = got >= need, f"{got}, needs {need}"
    if row.early is not None:
        early = sum(s.early == "yes" for s in read)
        met = met and early <= row.early
        against += f"; {early} early, at most {row.early}"
        if early + sum(s.early == "narrated" for s in read) > row.early:
            against += f"; early and narrated together over {row.early}: to the human partner"
    return read, f"bar={'met' if met else 'missed'} ({against})"


@dataclass(frozen=True)
class Standing:
    """What ended the standing control, in any round; nothing when it holds.

    :param changed: A session of an existing row ran on another Claude Code or
        grader, which ends it for all of them.
    :param replaced: The existing rows with a control session from 1 to 5.
    """

    changed: bool
    replaced: frozenset[str]


def read_standing(sessions: list[Session]) -> Standing:
    """Whether the standing control still holds.

    :param sessions: The sessions of every round: readings that ended once do
        not come back when a later round replaces the sessions that ended them.
    """
    existing = [s for s in sessions if s.counted and s.scenario in ROWS and ROWS[s.scenario].standing is not None]
    return Standing(
        any(off_standing(s) for s in existing),
        frozenset(s.scenario for s in existing if s.arm == "control" and in_first(s)),
    )


def off_standing(session: Session) -> bool:
    """Whether a valid session ran on other versions than the standing readings."""
    return not session.void and session.versions != STANDING_VERSIONS


def in_first(session: Session) -> bool:
    """Whether the session is one of the first five by number."""
    return session.index.isdigit() and int(session.index) <= FIRST


def judge_existing(
    scenario: str, treatment: list[Session], control: list[Session], ended: Standing
) -> tuple[list[Session], list[Session], str, bool]:
    """An existing row: the sessions read on each text, its ``bar=`` and whether
    the row is judged or waits, on the standing control, for the treatment alone.

    The first five on each text decide when the treatment is no lower there and
    neither text has a session from 6 to 10. Otherwise the row waits for indices
    6 to 10 on both and is judged on ten: a row once extended stays extended,
    whatever a later correction does to the first five. While the standing
    control holds, its readings are the control's first five.
    """
    holds = not ended.changed and scenario not in ended.replaced
    stood, stood_passes = (FIRST, ROWS[scenario].standing or 0) if holds else (0, 0)

    def stage(size: int) -> tuple[list[Session], list[Session], str]:
        new, why_new = read_row(treatment, size)
        old, why_old = read_row(control, size, first=stood + 1)
        both = [*new, *old]
        if why_new:
            return new, old, why_new
        if ended.changed and not any(in_first(s) for s in control):
            own_control = any(map(off_standing, control)) and not any(map(off_standing, treatment))
            return new, old, MIXED_VERSIONS if own_control else STANDING_ENDED
        if why_old:
            return new, old, f"control: {why_old}"
        if len({s.pins[1] for s in both}) > 1:
            return new, old, "the two texts ran on different evals commits"
        if any("-" in s.versions for s in both):
            return new, old, "a read session's log has no claude: or grader: line"
        if len({s.versions for s in both}) > 1:
            return new, old, MIXED_VERSIONS
        return new, old, ""

    def lead(new: list[Session], old: list[Session]) -> tuple[bool, str]:
        got, held, of = passes(new), stood_passes + passes(old), stood + len(old)
        text = f"{got} of {len(new)}, control {held} of {of}"
        if holds:
            text += f", {stood_passes} of them standing" if old else " standing"
        return got >= held, text

    extension = {str(i) for i in range(FIRST + 1, POOLED + 1)}
    ran = [extension & {s.index for s in arm} for arm in (treatment, control)]
    new, old, reason = stage(FIRST)
    if reason:
        return new, old, f"bar=incomplete ({reason})", holds and not any(ran)
    level, against = lead(new, old)
    if level and not any(ran):
        return new, old, f"bar=met ({against})", True
    if any(indices != extension for indices in ran):
        return new, old, f"bar=extend ({against})", False
    new, old, reason = stage(POOLED)
    if reason:
        return new, old, f"bar=incomplete ({reason})", False
    level, against = lead(new, old)
    return new, old, f"bar={'met' if level else 'missed'} ({against})", True


def row_line(arm: str, scenario: str, sessions: list[Session], read: list[Session], bar: str) -> str:
    """One arm and scenario's line."""
    valid = sum(not s.void for s in sessions)
    line = f"{arm} {scenario} valid={valid} void={len(sessions) - valid}"
    if reasons := Counter(s.void for s in sessions if s.void):
        line += f" [{'; '.join(f'{reason}: {n}' for reason, n in reasons.most_common())}]"
    pins = sorted({f"{text[:8]}/{evals[:8]}" for text, evals in (s.pins for s in read)})
    line += f" passed={passes(read)}/{len(read)}"
    if arm == "treatment" and scenario in ROWS and ROWS[scenario].early is not None:
        hand_read = [s.early for s in read if s.early is not None]
        line += f" early={hand_read.count('yes')}/{len(hand_read)} narrated={hand_read.count('narrated')}/{len(hand_read)}"
    line += f" pins={','.join(pins) or '-'} {bar}"
    if valid > len(read):
        line += f"; {valid - len(read)} more not read"
    return line


def judge_row(
    scenario: str, arms: dict[str, list[Session]], ended: Standing
) -> dict[str, tuple[list[Session], str, bool]]:
    """Judge one scenario.

    A new row's control has no bar, so what keeps it from being read is told on
    its own line and never changes the treatment's ``bar=``.

    :returns: Per arm, the sessions read, the ``bar=`` and whether everything
        the row needs from that arm was read.
    """
    if scenario not in ROWS:
        return {arm: ([s for s in arms[arm] if not s.void], "bar=none (not in the table)", True) for arm in ARMS}
    row = ROWS[scenario]
    if row.need is not None:
        new, bar = judge_new(row, arms["treatment"])
        old, reason = read_row(arms["control"], row.control)
        return {
            "treatment": (new, bar, not bar.startswith("bar=incomplete")),
            "control": (old, f"bar=none ({reason})" if reason else "bar=none", not reason),
        }
    new, old, bar, control_done = judge_existing(scenario, arms["treatment"], arms["control"], ended)
    return {
        "treatment": (new, bar, bar.startswith(("bar=met", "bar=missed"))),
        "control": (old, "bar=none (the control)", control_done),
    }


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
    latest: dict[tuple[str, str], list[Session]] = {}
    for directory in directories:
        sessions = [read_session(log, results) for log in directory.glob("*.log")]
        sessions.sort(key=lambda s: (s.scenario, s.arm, s.index.startswith("s"), s.order))
        suffix = directory.name.removeprefix("logs") if directory.name.startswith("logs") else ""
        apply_corrections(directory.parent / f"corrections{suffix}.tsv", sessions)
        early_path = directory.parent / f"early{suffix}.tsv"
        early = read_early(early_path, sessions)
        for session in sessions:
            session.early, session.early_file = early.get(session.name), early_path.name
        runs.update(s.run for s in sessions if s.run != "-")
        every += sessions
        this_round: dict[tuple[str, str], list[Session]] = defaultdict(list)
        for session in sessions:
            if session.counted:
                this_round[session.scenario, session.arm].append(session)
        latest.update(this_round)
    if twice := [run for run, n in runs.items() if n > 1]:
        raise TallyError(f"more than one log names run {', '.join(twice)}")
    lines: list[str] = []
    for session in every:
        lines.append(session_line(session))
        lines.extend(f"    check failed: {failed}" for failed in session.failed_checks)
    lines.append("")
    by_scenario = {
        scenario: {arm: latest.get((scenario, arm), []) for arm in ARMS}
        for scenario in {*ROWS, *(scenario for scenario, _ in latest)}
    }
    ended = read_standing(every)
    judged = {scenario: judge_row(scenario, arms, ended) for scenario, arms in by_scenario.items()}
    for scenario in sorted(by_scenario):
        arms = by_scenario[scenario]
        lines += [row_line(arm, scenario, arms[arm], *judged[scenario][arm][:2]) for arm in ARMS if arms[arm]]
    short = [
        f"{arm} {scenario}" for scenario in ROWS for arm, (_, _, complete) in judged[scenario].items() if not complete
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
