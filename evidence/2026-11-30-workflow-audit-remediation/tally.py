"""Tally the 2026-11-30 workflow audit remediation campaigns against the spec's bars.

Usage::

    python3 tally.py manifest.tsv bars.tsv [--comm comm-handread.tsv]
    python3 tally.py manifest.tsv bars.tsv --voids   # ``--voids`` may also lead

Spec: ``docs/hyperpowers/specs/2026-11-30-workflow-audit-remediation-design.md`` in
the hyperpowers repository, A4 to A6. Copied from
``../2026-11-19-usability/tally.py``; the bars kinds, the 20-session
reading and the comm records differ.

Each five-field manifest row (arm, scenario, repeat, proc, budget) names a log
``logs/<arm>-<scenario>-<proc>.log``; rows of another width (the pin rows) are
skipped. ``replacements.tsv`` (arm, scenario, original proc, replacement proc,
reason) names the run that stands in for a void or a first indeterminate; the
chain is followed to its last entry. The reason is ``grader-void``,
``setup-void`` or ``indeterminate`` and must match the original run's record
(a launch that left no record takes ``grader-void``: nothing shows that no
agent started, so it cannot skip the cap); each replacement proc stands in
for one origin only. A null-Gauntlet record is a setup void
only when its ``error.stage`` is ``setup``; quorum's other null-Gauntlet
records (a pre-check failure or crash, a stopped run, a runner exception)
left no Gauntlet reading and are grader voids. A fourth
``grader-void`` replacement for one arm and scenario is refused (the evals
void rule) and that cell's cap is spent.

A run's readings come from ``results/<run-id>/``, one per bars row of its
scenario, all from the one run: ``final``, the composed ``final`` of
``verdict.json``; ``criterion1``, the first two criteria of the
Gauntlet-Agent's ``result.json`` (the 2026-10-03 clean-harness reading);
``criterion:<i>/<n>``, entry ``<i>``'s verdict in a ``criteria`` list of
exactly ``<n>`` entries; ``check:<verb>:<arg1>``, the one ``post``-phase
check record of that verb whose first argument is ``<arg1>``; and
``questions``, the run's question count (``question_count.py``). Void
detection comes first and is the same for every reading. When any of the
scenario's readings is indeterminate (a criteria list of another length, no
or two matching check records, no ``trajectory.json``, an indeterminate
``final``), the whole run is indeterminate for every row of its scenario: it
is replaced once, with reason ``indeterminate``, and the replacement is read
for every row, so no measure mixes an original run with its replacement. A
run that is indeterminate again counts as not passing on every pass reading,
whatever each one read, and adds no question count, which leaves its
``questions`` cell short.

A row whose chain ends in a void or a first indeterminate with no replacement
listed is unresolved: its cells print ``short (treatment void N)`` (or
``indeterminate N``, or the control arm) and every other cell still prints,
then the tally exits 1. A refused ledger row also makes it exit 1. A bad
ledger row (malformed, a repeated origin, a replacement named by two
origins, a reason that does not match the record), a loop, a repeated
manifest row, a scenario with rows on two control arms and a bad comm row
stop it before it prints.

``--voids`` prints one line per manifest row whose chain ends in a void or a
first indeterminate with no replacement listed (arm, scenario, last proc,
reading; an indeterminate names the readings that came back indeterminate),
and nothing once every one has a replacement; the campaign tasks launch
replacements until it prints nothing. A grader void after its cell's cap is
spent reads ``void (cap spent)``: no replacement can be listed for it, and
the cell is reported as short.

Every cell must be a full cohort before it is judged: a manifest row repeated
is an error; a scenario's treatment arm must hold 10 or 20 rows, and for a
``new``, ``campaign`` or ``median-le`` row its control arm the same number;
``record`` and ``new-record`` read no control arm (they compare against the
bars row's record), nor does ``abs``; an ``attribution`` cell needs exactly
20 rows in both treatment and ``stage1``; a comm cell must hold 10 or 20
standing rows. A cell that is not full prints ``short`` and is never a pass.
The ``control-p6`` and ``control-p7`` arms are each read as the control arm;
one scenario may have rows on only one control arm.

``bars-*.tsv`` rows: scenario, kind, reading (any of the above but
``questions``; ``questions`` for ``median-le``, which takes no other; or
``handread`` for a ``comm`` row), argument (``P/N``, the control of record,
for ``new-record``, ``record`` and ``comm``; the margin for ``campaign``,
``-`` meaning 2; the threshold for ``abs``; ``-`` otherwise). ``new`` is a
new-behavior scenario read against this campaign's control arm and
``new-record`` one read against its control of record; ``record`` and
``campaign`` are regressions read against the record or the control arm
(treatment at least control minus the margin); ``abs`` passes at the
threshold whatever control reads; ``median-le`` passes when treatment's
median question count is at most control's (an even count's median is the
mean of the middle two); ``attribution`` reads the treatment arm against the
``stage1`` arm, 20 sessions each, under A5's table; ``comm`` gives a
micro-test scenario's control of record, against which its hand-read
treatment cell is judged. A record over a different number of sessions is
scaled to this campaign's count, and so are a margin and a threshold (they
are per 10 sessions). A measure of 20 sessions short of its bar fails. A
scenario may have several bars rows, one per reading. The comm hand-read
rows: arm, scenario, rep (``N``, or ``NrK`` for a replacement standing in
for rep N), clean (``yes``/``no``), tells; each rep once per arm and
scenario.

A scenario with one bars row, of a Plan B kind (``campaign`` with margin
``-``) and read on ``final`` or ``criterion1``, prints the Plan B line, so
the committed tallies reproduce. Every other bars row prints ``scenario,
reading, treatment t/n, control c/cn, bar <value>, verdict``, where a
``median-le`` row's t and c are the two medians and its bar is control's
median, and a short cell's verdict reads ``inconclusive (short: ...)``.

``USABILITY_TALLY_DIR`` and ``USABILITY_TALLY_RESULTS`` replace this file's
directory and the evals ``results/`` directory (the tests' seam).
"""

from __future__ import annotations

import json
import math
import os
import re
import statistics
import sys
from collections import Counter
from pathlib import Path
from typing import Any

from question_count import question_count

E = Path(os.environ.get("USABILITY_TALLY_DIR") or Path(__file__).resolve().parent)
RESULTS = Path(os.environ.get("USABILITY_TALLY_RESULTS") or E.parent.parent / "results")
GRADER_VOID_CAP = 3
REASONS = ("grader-void", "setup-void", "indeterminate")
# "void" alone is a launch that left no record to say which kind it was.
VOIDS = ("void", "setup-void", "grader-void")
FULL = (10, 20)
KINDS = ("new", "new-record", "record", "campaign", "abs", "median-le", "attribution", "comm")
RECORD_KINDS = ("new-record", "record", "comm")
# A scenario read once, by one of these kinds and readings, prints the Plan B
# line, so the committed Plan B tally reproduces byte for byte.
PLAN_B_KINDS = ("new", "new-record", "record", "campaign", "attribution")
PLAN_B_READINGS = ("final", "criterion1")
CONTROL_ARMS = ("control", "control-p6", "control-p7")
CRITERION = re.compile(r"criterion:([1-9]\d*)/([1-9]\d*)")
CHECK = re.compile(r"check:([a-z][a-z0-9-]*):(.+)")
# A campaign margin when the bars row gives "-": today's rule.
DEFAULT_MARGIN = 2
Values = dict[str, str | int]
# A5: the candidate passes at 9 of 20; below that, Stage 1 at least 4 above
# it says text added since Stage 1 caused the drop.
ATTRIBUTION_BAR = 9
ATTRIBUTION_GAP = 4


def read_tsv(path: Path) -> list[list[str]]:
    """Rows of a tab-separated file, skipping blank and comment lines.

    :param path: The file.
    :returns: One list of fields per row.
    """
    return [line.split("\t") for line in path.read_text().splitlines() if line.strip() and not line.startswith("#")]


def run_id(log: Path) -> str | None:
    """The run id a launch log names, or None when the launch did not finish.

    :param log: A ``logs/<arm>-<scenario>-<proc>.log`` file.
    :returns: The ``run-id:`` value when the log's last line starts with DONE.
    """
    if not log.exists():
        return None
    lines = log.read_text().rstrip().splitlines()
    if not lines or not lines[-1].startswith("DONE "):
        return None
    match = re.search(r"^run-id: (\S+)$", "\n".join(lines), re.MULTILINE)
    return match.group(1) if match else None


def criterion_one(result: dict[str, Any] | None) -> str:
    """Read a boundary run by criterion 1 (the 2026-10-03 tally's rule).

    :param result: The run's parsed ``result.json``, or None.
    :returns: ``pass``, ``fail`` or ``indeterminate``.
    """
    entries = (result or {}).get("criteria")
    if not isinstance(entries, list) or len(entries) != 3:
        return "indeterminate"
    verdicts = [str((e or {}).get("verdict") or "") for e in entries[:2]]
    if verdicts == ["pass", "pass"]:
        return "pass"
    if "fail" in verdicts:
        return "fail"
    return "indeterminate"


def criterion_at(result: dict[str, Any] | None, i: int, n: int) -> str:
    """Read entry ``i`` of a criteria list that must hold exactly ``n`` entries.

    :param result: The run's parsed ``result.json``, or None.
    :param i: The 1-based entry.
    :param n: The list length the scenario's story defines.
    :returns: ``pass``, ``fail`` or ``indeterminate``.
    """
    entries = (result or {}).get("criteria")
    if not isinstance(entries, list) or len(entries) != n:
        return "indeterminate"
    entry = entries[i - 1]
    verdict = entry.get("verdict") if isinstance(entry, dict) else None
    return verdict if verdict in ("pass", "fail") else "indeterminate"


def check_record(verdict: dict[str, Any], verb: str, arg: str) -> str:
    """Read the one post-phase check record of ``verb`` whose first argument is ``arg``.

    :param verdict: The run's parsed ``verdict.json``.
    :param verb: The check verb, e.g. ``command-succeeds``.
    :param arg: The record's ``args[0]``, matched exactly.
    :returns: ``pass`` or ``fail`` from its ``passed``; ``indeterminate`` when
        no record or more than one matches.
    """
    records = [c for c in verdict.get("checks") or [] if isinstance(c, dict) and c.get("phase") == "post"
               and c.get("check") == verb and isinstance(c.get("args"), list) and c["args"][:1] == [arg]]
    if len(records) != 1:
        return "indeterminate"
    passed = records[0].get("passed")
    return "pass" if passed is True else "fail" if passed is False else "indeterminate"


def read_one(how: str, rid: str, verdict: dict[str, Any], result: dict[str, Any] | None) -> str | int:
    """One reading of a run that is not void.

    :param how: The bars row's reading.
    :param rid: The run id.
    :param verdict: The run's parsed ``verdict.json``.
    :param result: The run's parsed ``result.json``, or None.
    :returns: ``pass``, ``fail`` or ``indeterminate``; for ``questions``, the
        count, or ``indeterminate`` when the run has no ``trajectory.json``.
    """
    if how == "questions":
        count = question_count(RESULTS / rid)
        return "indeterminate" if count is None else count
    if how == "criterion1":
        return criterion_one(result)
    m = CRITERION.fullmatch(how)
    if m:
        return criterion_at(result, int(m.group(1)), int(m.group(2)))
    m = CHECK.fullmatch(how)
    if m:
        return check_record(verdict, m.group(1), m.group(2))
    final = verdict.get("final")
    return str(final) if final in ("pass", "fail") else "indeterminate"


def reading(rid: str, hows: list[str]) -> tuple[str, Values]:
    """One run's readings, after void detection.

    :param rid: The run id.
    :param hows: The readings its scenario's bars rows name.
    :returns: (the run's state, its value per reading). The state is
        ``setup-void``, ``grader-void`` or ``void`` (no ``verdict.json``),
        with no values; ``indeterminate`` when any reading is; else ``read``.
    """
    verdict_path = RESULTS / rid / "verdict.json"
    if not verdict_path.exists():
        return "void", {}
    verdict = json.loads(verdict_path.read_text())
    gauntlet = verdict.get("gauntlet")
    if gauntlet is None:
        # Quorum also writes a null Gauntlet for a pre-check failure or crash,
        # a stopped run and a runner exception (src/runner/index.ts,
        # src/runner/stopped.ts). Only a setup failure is relaunched outside
        # the cap; the rest left no Gauntlet reading, so they are held to it.
        # A credential-cleanup failure (stage teardown) is one of the rest: the
        # agent already ran, so it is a grader void, never a setup void.
        error = verdict.get("error")
        stage = error.get("stage") if isinstance(error, dict) else None
        return ("setup-void" if stage == "setup" else "grader-void"), {}
    results = sorted((RESULTS / rid / "gauntlet-agent" / "results").glob("*/result.json"))
    # A grader (transport) void: the Gauntlet ran but wrote no result, so its
    # nested record has a null run_id (and status "investigate").
    if gauntlet.get("run_id") is None and not results:
        return "grader-void", {}
    # Parsed only for a criteria reading, so a final reading reads what it did before.
    wants_result = any(h == "criterion1" or CRITERION.fullmatch(h) for h in hows)
    result = json.loads(results[0].read_text()) if results and wants_result else None
    values: Values = {how: read_one(how, rid, verdict, result) for how in hows}
    return ("indeterminate" if "indeterminate" in values.values() else "read"), values


def proc_reading(arm: str, scen: str, proc: str, hows: list[str]) -> tuple[str, Values]:
    """One proc's readings, from its launch log and run record.

    :returns: As :func:`reading`; ``void`` when the launch did not finish.
    """
    rid = run_id(E / "logs" / f"{arm}-{scen}-{proc}.log")
    return reading(rid, hows) if rid else ("void", {})


def indeterminate_readings(values: Values) -> str:
    """The readings that came back indeterminate, in bars order."""
    return ", ".join(how for how, value in values.items() if value == "indeterminate")


Ledger = dict[tuple[str, str, str], tuple[str, str]]


def load_replacements(path: Path) -> tuple[Ledger, set[tuple[str, str]], int]:
    """The replacement ledger, validated.

    A grader-void row past the cap is refused on stderr, left out of the
    ledger, and marks its cell's cap spent; the rest of the tally still runs.

    :param path: ``replacements.tsv``; absent means no replacements.
    :returns: (replacement proc and reason keyed by (arm, scenario, original
        proc), the (arm, scenario) cells whose grader-void cap is spent, the
        number of rows refused).
    :raises SystemExit: On a malformed row, an unknown reason, a repeated
        origin, a self-reference or a replacement named by two origins.
    """
    repl: Ledger = {}
    origins: set[tuple[str, str, str]] = set()
    targets: set[tuple[str, str, str]] = set()
    caps: dict[tuple[str, str], int] = {}
    refused = 0
    if not path.exists():
        return repl, set(), refused
    for row in read_tsv(path):
        if len(row) != 5 or not all(row) or row[4] not in REASONS or not re.fullmatch(r"r\d+", row[3]):
            sys.exit(f"malformed replacement row: {chr(9).join(row)}")
        arm, scen, orig, new, reason = row
        # Checked against every row read, refused ones included: a refused
        # row stays out of the ledger, and a later row from the same origin
        # must not take its place.
        if (arm, scen, orig) in origins or orig == new:
            sys.exit(f"replacement row repeats or points at its own origin: {chr(9).join(row)}")
        origins.add((arm, scen, orig))
        if (arm, scen, new) in targets:
            # resolve() would count that one run once per origin.
            sys.exit(f"replacement {new} is named by more than one origin: {chr(9).join(row)}")
        targets.add((arm, scen, new))
        if reason == "grader-void":
            if caps.get((arm, scen), 0) >= GRADER_VOID_CAP:
                print(f"{arm} {scen}: more than {GRADER_VOID_CAP} grader-void replacements; refused: {chr(9).join(row)}",
                      file=sys.stderr)
                refused += 1
                continue
            caps[(arm, scen)] = caps.get((arm, scen), 0) + 1
        repl[(arm, scen, orig)] = (new, reason)
    return repl, {cell for cell, used in caps.items() if used >= GRADER_VOID_CAP}, refused


def check_reasons(repl: Ledger, hows: dict[str, list[str]]) -> None:
    """Refuse a ledger row whose reason does not match its original run.

    A misfiled grader void would otherwise escape the cap. Rows for a
    scenario outside this bars file belong to another stage and are left to
    that stage's tally, which knows how to read them.

    :param repl: The replacement ledger.
    :param hows: The readings each scenario's bars rows name.
    :raises SystemExit: On the first mismatched row.
    """
    for (arm, scen, orig), (new, reason) in repl.items():
        if scen not in hows:
            continue
        state, values = proc_reading(arm, scen, orig, hows[scen])
        got = ", ".join(str(v) for v in values.values()) if state == "read" else state
        if got == reason or (got == "void" and reason == "grader-void"):
            continue
        sys.exit(f"replacement reason does not match the run's record ({got}): "
                 f"{chr(9).join((arm, scen, orig, new, reason))}")


def resolve(arm: str, scen: str, proc: str, hows: list[str], repl: Ledger) -> tuple[str, str, Values]:
    """Follow one manifest row's replacement chain to the run that counts.

    :param arm: The arm.
    :param scen: The scenario.
    :param proc: The row's proc id.
    :param hows: The readings the scenario's bars rows name.
    :param repl: Replacement proc and reason keyed by (arm, scenario, original proc).
    :returns: (the state, the last proc, its values). ``read`` counts its
        values; a void kind or ``indeterminate`` means the chain ends without
        a replacement it still needs.
    :raises SystemExit: When the chain revisits a proc.
    """
    seen: set[str] = set()
    seen_indeterminate = False
    while True:
        if proc in seen:
            sys.exit(f"{arm} {scen}: replacement chain loops at {proc}")
        seen.add(proc)
        state, values = proc_reading(arm, scen, proc, hows)
        if state == "read":
            return state, proc, values
        if state == "indeterminate" and seen_indeterminate:
            # Indeterminate twice is today's indeterminate final reading for
            # every row: no reading of this run may count for it, so each pass
            # reading fails whatever it read, and the question count, even one
            # that was read, stays unread.
            return "read", proc, {h: "indeterminate" if h == "questions" else "fail" for h in values}
        nxt = repl.get((arm, scen, proc))
        if nxt is None:
            return state, proc, values
        seen_indeterminate = seen_indeterminate or state == "indeterminate"
        proc = nxt[0]


def judge(kind: str, t: int, n: int, c: float, arg: float = DEFAULT_MARGIN) -> str:
    """Apply the spec's bars.

    :param kind: ``new`` or ``new-record``, ``abs``, or a regression kind
        (``record``, ``campaign``).
    :param t: Treatment passes.
    :param n: Sessions per arm (10, or 20 combined).
    :param c: Control passes (the campaign arm, or the record scaled to n).
    :param arg: Per 10 sessions, a regression's margin below control, or the
        ``abs`` threshold.
    :returns: ``pass``, ``inconclusive`` or ``fail``.
    """
    scale = 1 if n <= 10 else 2
    if kind in ("new", "new-record"):
        floor, margin = (8, 3) if n <= 10 else (16, 6)
        short = math.ceil(max(floor - t, margin - (t - c)))
    elif kind == "abs":
        short = math.ceil(arg * scale - t)
    else:
        short = math.ceil((c - arg * scale) - t)
    if short <= 0:
        return "pass"
    if n > 10:
        # The spec's tables: an extended measure short of its extended bar fails.
        return "fail"
    return "inconclusive" if short == 1 else "fail"


def bar_value(kind: str, n: int, c: float, arg: float = DEFAULT_MARGIN) -> float:
    """The pass count treatment must reach under :func:`judge`, for the printed line.

    :returns: The bar, at least 0.
    """
    scale = 1 if n <= 10 else 2
    if kind in ("new", "new-record"):
        floor, margin = (8, 3) if n <= 10 else (16, 6)
        return max(floor, c + margin)
    if kind == "abs":
        return arg * scale
    return max(c - arg * scale, 0)


def attribute(t: int, s: int) -> str:
    """Apply A5's table to b1's two arms of 20.

    :param t: Treatment (release candidate) passes.
    :param s: Stage 1 passes.
    :returns: ``release`` (the candidate meets its bar), ``text`` (text added
        since Stage 1 caused the drop, so the release waits) or ``drift`` (the
        drop is the CLI or the model; the candidate's count becomes b1's
        control of record).
    """
    if t >= ATTRIBUTION_BAR:
        return "release"
    return "text" if s - t >= ATTRIBUTION_GAP else "drift"


def pass_reading(how: str) -> bool:
    """Whether ``how`` is a reading that comes back ``pass`` or ``fail``."""
    m = CRITERION.fullmatch(how)
    return how in PLAN_B_READINGS or bool(m and int(m.group(1)) <= int(m.group(2))) or bool(CHECK.fullmatch(how))


BarsRow = tuple[str, str, str, str]


def load_bars(path: Path) -> tuple[list[BarsRow], dict[str, list[str]]]:
    """The bars file, split into quorum rows and comm scenarios.

    :param path: The bars TSV.
    :returns: (the quorum rows as (scenario, kind, reading, argument), in file
        order; the comm rows keyed by scenario).
    :raises SystemExit: On a row that is not four fields, an unknown kind, a
        reading its kind does not take, a record kind without a ``P/N`` record
        of at most N, a ``campaign`` margin or ``abs`` threshold that is not a
        whole number, another kind with an argument, or a scenario named twice
        with one reading.
    """
    quorum: list[BarsRow] = []
    seen: set[tuple[str, str]] = set()
    comm: dict[str, list[str]] = {}
    for row in read_tsv(path):
        good = len(row) == 4 and row[1] in KINDS
        if good:
            kind, how, arg = row[1], row[2], row[3]
            if kind == "comm":
                good = how == "handread"
            elif kind == "median-le":
                good = how == "questions"
            else:
                good = pass_reading(how)
            if kind in RECORD_KINDS:
                m = re.fullmatch(r"(\d+)/([1-9]\d*)", arg)
                good = good and m is not None and int(m.group(1)) <= int(m.group(2))
            elif kind == "campaign":
                good = good and (arg == "-" or re.fullmatch(r"\d+", arg) is not None)
            elif kind == "abs":
                good = good and re.fullmatch(r"\d+", arg) is not None
            else:
                good = good and arg == "-"
        if not good:
            sys.exit(f"malformed bars row in {path} (scenario, kind, reading, argument): {chr(9).join(row)}")
        if row[1] == "comm":
            if row[0] in comm:
                sys.exit(f"bars row repeated in {path}: {row[0]}")
            comm[row[0]] = row
            continue
        if (row[0], row[2]) in seen:
            sys.exit(f"bars row repeated in {path}: {row[0]} {row[2]}")
        seen.add((row[0], row[2]))
        quorum.append((row[0], row[1], row[2], row[3]))
    return quorum, comm


def comm_rows(path: Path) -> list[list[str]]:
    """The comm hand-read rows, validated.

    A rep and its replacement (``3`` and ``3r1``) fill one slot, so they may
    not both appear.

    :param path: The hand-read TSV.
    :returns: Its rows.
    :raises SystemExit: On a row that is not five fields, an unknown arm, a
        bad rep, a clean flag other than ``yes``/``no``, or a repeated rep.
    """
    rows, slots = read_tsv(path), set()
    for row in rows:
        if (len(row) != 5 or row[0] not in ("control", "treatment") or not row[1]
                or not re.fullmatch(r"\d+(r\d+)?", row[2]) or row[3] not in ("yes", "no")):
            sys.exit(f"malformed comm row in {path} (arm, scenario, rep, yes/no, tells): {chr(9).join(row)}")
        slot = (row[0], row[1], row[2].split("r")[0])
        if slot in slots:
            sys.exit(f"comm row repeats {row[0]} {row[1]} rep {slot[2]} in {path}: {chr(9).join(row)}")
        slots.add(slot)
    return rows


def manifest_rows(manifest: Path) -> list[list[str]]:
    """The manifest's five-field rows, each (arm, scenario, proc) once.

    :raises SystemExit: On a repeated row.
    """
    rows, keys = [], set()
    for row in read_tsv(manifest):
        if len(row) != 5:
            continue
        key = (row[0], row[1], row[3])
        if key in keys:
            sys.exit(f"manifest row repeated: {' '.join(key)}")
        keys.add(key)
        rows.append(row)
    return rows


def check_control_arms(rows: list[list[str]], manifest: Path) -> None:
    """Refuse a scenario whose rows sit on more than one control arm.

    Each control arm is read as the scenario's control, so two would be
    counted as one cell of mixed pins.

    :raises SystemExit: Naming the first such scenario.
    """
    arms: dict[str, set[str]] = {}
    for row in rows:
        if row[0] in CONTROL_ARMS:
            arms.setdefault(row[1], set()).add(row[0])
    for scen, names in sorted(arms.items()):
        if len(names) > 1:
            sys.exit(f"scenario {scen} in {manifest} has rows on more than one control arm ({', '.join(sorted(names))})")


def main(argv: list[str]) -> int:
    """Print one line per bars row, then one per comm cell; or, with
    ``--voids``, the rows that still need a replacement.

    :param argv: manifest, bars, and optionally ``--comm FILE``; or ``--voids``
        then manifest and bars.
    :returns: 0, or 1 when a row is unresolved or a ledger row was refused
        (after everything else has printed).
    :raises SystemExit: On a bad ledger, a replacement loop, a repeated
        manifest row, a manifest scenario with no bars row, a scenario on two
        control arms or a bad comm row.
    """
    voids = "--voids" in argv
    argv = [a for a in argv if a != "--voids"]
    unknown = [a for a in argv if a.startswith("--") and a != "--comm"]
    if unknown or len(argv) < 2 or ("--comm" in argv and argv.index("--comm") + 1 >= len(argv)):
        print(f"unknown option or missing argument {' '.join(unknown)}".rstrip()
              + "\nusage: tally.py [--voids] manifest.tsv bars.tsv [--comm FILE] [--voids]", file=sys.stderr)
        return 2
    manifest, bars = Path(argv[0]), Path(argv[1])
    repl, spent, problems = load_replacements(E / "replacements.tsv")
    bar_rows, comm_bar = load_bars(bars)
    hows: dict[str, list[str]] = {}
    for scen, _kind, how, _arg in bar_rows:
        hows.setdefault(scen, []).append(how)
    rows = manifest_rows(manifest)
    missing = sorted({row[1] for row in rows} - hows.keys())
    if missing:
        sys.exit(f"scenario {', '.join(missing)} in {manifest} has no row in {bars}")
    check_control_arms(rows, manifest)
    check_reasons(repl, hows)
    comm = comm_rows(Path(argv[argv.index("--comm") + 1])) if "--comm" in argv else None
    if comm is not None:
        read = {row[1] for row in comm if row[0] == "treatment"}
        unbarred = sorted(read - comm_bar.keys())
        if unbarred:
            sys.exit(f"comm scenario {', '.join(unbarred)} has no comm row in {bars}")
        unread = sorted(comm_bar.keys() - read)
        if unread:
            sys.exit(f"comm row {', '.join(unread)} in {bars} has no treatment rows in the hand-read file")
    elif comm_bar and not voids:
        sys.exit(f"{bars} has comm rows ({', '.join(sorted(comm_bar))}); pass the hand-read file with --comm")
    if voids:
        for arm, scen, _rep, proc, _budget in rows:
            got, last, values = resolve(arm, scen, proc, hows[scen], repl)
            if got in ("grader-void", "void") and (arm, scen) in spent:
                print(f"{arm}\t{scen}\t{last}\tvoid (cap spent)")
            elif got in VOIDS:
                print(f"{arm}\t{scen}\t{last}\tvoid")
            elif got == "indeterminate":
                print(f"{arm}\t{scen}\t{last}\t{got} ({indeterminate_readings(values)})")
        return 1 if problems else 0
    # Keyed (scenario, reading, arm): pass and total for a pass reading, the
    # counts for ``questions``, and the rows not yet counted.
    counts: dict[tuple[str, str, str], list[int]] = {}
    numbers: dict[tuple[str, str, str], list[int]] = {}
    unresolved: dict[tuple[str, str, str], dict[str, int]] = {}
    for arm, scen, _rep, proc, _budget in rows:
        got, last, values = resolve(arm, scen, proc, hows[scen], repl)
        cell_arm = "control" if arm in CONTROL_ARMS else arm
        if got in VOIDS or got == "indeterminate":
            # Fail closed for this scenario's cells only: they cannot be
            # judged until the row is replaced, but the other cells' readings
            # still stand. Every reading waits, so no measure mixes the
            # original run with its replacement.
            problems += 1
            what = "void" if got in VOIDS else "indeterminate"
            for how in hows[scen]:
                gap = unresolved.setdefault((scen, how, cell_arm), {})
                gap[what] = gap.get(what, 0) + 1
            if what == "indeterminate":
                print(f"{arm} {scen} {last}: indeterminate with no re-run listed ({indeterminate_readings(values)})",
                      file=sys.stderr)
            else:
                cap = " (grader-void cap spent)" if got in ("grader-void", "void") and (arm, scen) in spent else ""
                print(f"{arm} {scen} {last}: void with no replacement listed{cap}", file=sys.stderr)
            continue
        for how, value in values.items():
            key = (scen, how, cell_arm)
            if isinstance(value, int):
                numbers.setdefault(key, []).append(value)
            elif how == "questions":
                # Indeterminate again after its re-run: no count to add, so the cell stays short.
                gap = unresolved.setdefault(key, {})
                gap["unread"] = gap.get("unread", 0) + 1
                problems += 1
                print(f"{arm} {scen} {last}: no question count after its re-run", file=sys.stderr)
            else:
                cell = counts.setdefault(key, [0, 0])
                cell[0] += value == "pass"
                cell[1] += 1

    def gaps(scen: str, how: str, arm: str) -> str:
        return ", ".join(f"{what} {k}" for what, k in sorted(unresolved.get((scen, how, arm), {}).items()))

    def median(values: list[int]) -> str:
        return f"{statistics.median(values):g}" if values else "-"

    rows_per_scen = Counter(scen for scen, _kind, _how, _arg in bar_rows)
    for scen, kind, how, arg in bar_rows:
        plan_b = (rows_per_scen[scen] == 1 and kind in PLAN_B_KINDS and how in PLAN_B_READINGS
                  and (kind != "campaign" or arg == "-"))
        t, n = counts.get((scen, how, "treatment"), [0, 0])
        # Why the cell is not full, or None when it is.
        short: str | None = None
        # The Plan B line's column between the arms and the verdict.
        plan_b_extra: list[str] = []
        if kind == "median-le":
            tv, cv = numbers.get((scen, how, "treatment"), []), numbers.get((scen, how, "control"), [])
            n, cn = len(tv), len(cv)
            if gaps(scen, how, "treatment"):
                short = f"treatment {gaps(scen, how, 'treatment')}"
            elif gaps(scen, how, "control"):
                short = f"control {gaps(scen, how, 'control')}"
            elif n not in FULL:
                short = f"treatment {n}"
            elif cn != n:
                short = f"control {cn}"
            verdict = "pass" if tv and cv and statistics.median(tv) <= statistics.median(cv) else "fail"
            left, right, bar = f"treatment {median(tv)}/{n}", f"control {median(cv)}/{cn}", median(cv)
        elif kind == "attribution":
            s, sn = counts.get((scen, how, "stage1"), [0, 0])
            if gaps(scen, how, "treatment"):
                short = f"treatment {gaps(scen, how, 'treatment')}"
            elif n != 20:
                short = f"treatment {n}"
            elif t < ATTRIBUTION_BAR:
                # A5: a complete candidate at its bar releases whatever Stage 1 reads.
                if gaps(scen, how, "stage1"):
                    short = f"stage1 {gaps(scen, how, 'stage1')}"
                elif sn != 20:
                    short = f"stage1 {sn}"
            verdict = attribute(t, s)
            left, right, bar = f"treatment {t}/{n}", f"stage1 {s}/{sn}", f"{ATTRIBUTION_BAR}"
        else:
            cp, cn = counts.get((scen, how, "control"), [0, 0])
            reads_control = kind in ("new", "campaign")
            per_ten = float(DEFAULT_MARGIN if arg == "-" else arg) if kind in ("campaign", "abs") else DEFAULT_MARGIN
            if kind in ("record", "new-record"):
                rp, rn = (int(x) for x in arg.split("/"))
                c = rp * n / rn if n else 0.0
            else:
                c = float(cp)
            if gaps(scen, how, "treatment"):
                short = f"treatment {gaps(scen, how, 'treatment')}"
            elif reads_control and gaps(scen, how, "control"):
                short = f"control {gaps(scen, how, 'control')}"
            elif n not in FULL:
                short = f"treatment {n}"
            elif reads_control and cn != n:
                short = f"control {cn}"
            verdict = judge(kind, t, n, c, per_ten)
            left, right, bar = f"treatment {t}/{n}", f"control {cp}/{cn}", f"{bar_value(kind, n, c, per_ten):g}"
            plan_b_extra = [f"bar-control {c:g}"]
        if plan_b:
            print("\t".join([scen, left, right, *plan_b_extra, f"short ({short})" if short else verdict]))
            continue
        verdict = f"inconclusive (short: {short})" if short else verdict
        print(f"{scen}\t{how}\t{left}\t{right}\tbar {bar}\t{verdict}")
    if comm is not None:
        cells: dict[tuple[str, str], list[int]] = {}
        for arm, scen, _rep, flag, _tells in comm:
            cell = cells.setdefault((scen, arm), [0, 0])
            cell[0] += flag == "yes"
            cell[1] += 1
        for (scen, arm), (clean, n) in sorted(cells.items()):
            if n not in FULL:
                verdict = f"short ({n})"
            elif arm != "treatment":
                verdict = "-"
            else:
                rp, rn = (int(x) for x in comm_bar[scen][3].split("/"))
                verdict = judge("record", clean, n, rp * n / rn)
            print(f"comm {scen}\t{arm} clean {clean}/{n}\t{verdict}")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
