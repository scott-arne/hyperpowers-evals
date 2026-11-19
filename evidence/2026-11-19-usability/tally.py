"""Tally the 2026-11-19 usability campaign against the spec's pass bars.

Usage::

    python3 tally.py manifest-stage1.tsv bars-stage1.tsv [--comm task-4-runs/comm-handread.tsv]
    python3 tally.py --voids manifest-stage1.tsv bars-stage1.tsv

Spec: ``docs/hyperpowers/specs/2026-11-19-usability-asking-showing-finishing-design.md``
in the hyperpowers repository, decision 11.

Each five-field manifest row (arm, scenario, repeat, proc, budget) names a log
``logs/<arm>-<scenario>-<proc>.log``; rows of another width (the pin rows) are
skipped. ``replacements.tsv`` (arm, scenario, original proc, replacement proc,
reason) names the run that stands in for a void or a first indeterminate; the
chain is followed to its last entry. The reason is ``grader-void``,
``setup-void`` or ``indeterminate``; more than three ``grader-void``
replacements for one arm and scenario is an error (the evals void rule). A
run's reading comes from ``results/<run-id>/``: the composed ``final`` of
``verdict.json``, or, for a scenario read on ``criterion1``, the first two
criteria of the Gauntlet-Agent's ``result.json`` (the 2026-10-03
clean-harness reading). A void with no replacement is an error; an
indeterminate whose replacement is also indeterminate counts as not passing.

``--voids`` prints one line per manifest row whose chain ends in a void or a
first indeterminate with no replacement listed (arm, scenario, last proc,
reading), and nothing once every one has a replacement; Tasks 4, 9 and 14
launch replacements until it prints nothing.

Every cell must be a full cohort before it is judged: a manifest row repeated
is an error; a scenario's treatment arm must hold 10 or 20 rows, and for a
``new`` or ``campaign`` scenario its control arm the same number; a comm cell
must hold 10 or 20 standing rows. A cell that is not full prints ``short``
and is never a pass.

``bars-*.tsv`` rows: scenario, kind (``new``, ``record`` or ``campaign``),
reading (``final`` or ``criterion1``), control of record (``P/N`` for
``record``, ``-`` otherwise). ``campaign`` is a regression read against this
campaign's control arm. A record over a different number of sessions is
scaled to this campaign's count. The comm hand-read rows: arm, scenario, rep,
clean (``yes``/``no``), tells; their control of record is every run clean.

``USABILITY_TALLY_DIR`` and ``USABILITY_TALLY_RESULTS`` replace this file's
directory and the evals ``results/`` directory (the tests' seam).
"""

from __future__ import annotations

import json
import math
import os
import re
import sys
from pathlib import Path
from typing import Any

E = Path(os.environ.get("USABILITY_TALLY_DIR") or Path(__file__).resolve().parent)
RESULTS = Path(os.environ.get("USABILITY_TALLY_RESULTS") or E.parent.parent / "results")
GRADER_VOID_CAP = 3
REASONS = ("grader-void", "setup-void", "indeterminate")
FULL = (10, 20)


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


def reading(rid: str, how: str) -> str:
    """One run's reading.

    :param rid: The run id.
    :param how: ``final`` or ``criterion1``.
    :returns: ``pass``, ``fail``, ``indeterminate`` or ``void``.
    """
    verdict_path = RESULTS / rid / "verdict.json"
    if not verdict_path.exists():
        return "void"
    verdict = json.loads(verdict_path.read_text())
    gauntlet = verdict.get("gauntlet")
    if gauntlet is None:
        return "void"
    results = sorted((RESULTS / rid / "gauntlet-agent" / "results").glob("*/result.json"))
    # A grader (transport) void: the Gauntlet ran but wrote no result, so its
    # nested record has a null run_id (and status "investigate").
    if gauntlet.get("run_id") is None and not results:
        return "void"
    if how == "criterion1":
        return criterion_one(json.loads(results[0].read_text()) if results else None)
    final = verdict.get("final")
    return str(final) if final in ("pass", "fail") else "indeterminate"


def load_replacements(path: Path) -> dict[tuple[str, str, str], str]:
    """The replacement ledger, validated.

    :param path: ``replacements.tsv``; absent means no replacements.
    :returns: Replacement proc keyed by (arm, scenario, original proc).
    :raises SystemExit: On a malformed row, an unknown reason, a repeated
        origin, a self-reference or a spent grader-void cap.
    """
    repl: dict[tuple[str, str, str], str] = {}
    caps: dict[tuple[str, str], int] = {}
    if not path.exists():
        return repl
    for row in read_tsv(path):
        if len(row) != 5 or not all(row) or row[4] not in REASONS or not re.fullmatch(r"r\d+", row[3]):
            sys.exit(f"malformed replacement row: {chr(9).join(row)}")
        arm, scen, orig, new, reason = row
        if (arm, scen, orig) in repl or orig == new:
            sys.exit(f"replacement row repeats or points at its own origin: {chr(9).join(row)}")
        if reason == "grader-void":
            caps[(arm, scen)] = caps.get((arm, scen), 0) + 1
            if caps[(arm, scen)] > GRADER_VOID_CAP:
                sys.exit(f"{arm} {scen}: more than {GRADER_VOID_CAP} grader-void replacements")
        repl[(arm, scen, orig)] = new
    return repl


def resolve(arm: str, scen: str, proc: str, how: str, repl: dict[tuple[str, str, str], str]) -> tuple[str, str]:
    """Follow one manifest row's replacement chain to the reading that counts.

    :param arm: The arm.
    :param scen: The scenario.
    :param proc: The row's proc id.
    :param how: ``final`` or ``criterion1``.
    :param repl: Replacement proc keyed by (arm, scenario, original proc).
    :returns: (``pass`` | ``fail`` | ``void`` | ``indeterminate``, the last proc);
        ``void`` and ``indeterminate`` mean the chain ends without a replacement
        it still needs.
    :raises SystemExit: When the chain revisits a proc.
    """
    seen: set[str] = set()
    seen_indeterminate = False
    while True:
        if proc in seen:
            sys.exit(f"{arm} {scen}: replacement chain loops at {proc}")
        seen.add(proc)
        rid = run_id(E / "logs" / f"{arm}-{scen}-{proc}.log")
        got = reading(rid, how) if rid else "void"
        if got in ("pass", "fail"):
            return got, proc
        if got == "indeterminate" and seen_indeterminate:
            return "fail", proc
        nxt = repl.get((arm, scen, proc))
        if nxt is None:
            return got, proc
        seen_indeterminate = seen_indeterminate or got == "indeterminate"
        proc = nxt


def standing(arm: str, scen: str, proc: str, how: str, repl: dict[tuple[str, str, str], str]) -> str:
    """The reading that counts for one manifest row.

    :returns: ``pass`` or ``fail`` (a first indeterminate left unreplaced is
        not passing).
    :raises SystemExit: When the chain ends in a void.
    """
    got, last = resolve(arm, scen, proc, how, repl)
    if got == "void":
        sys.exit(f"{arm} {scen} {last}: void with no replacement listed")
    return "pass" if got == "pass" else "fail"


def judge(kind: str, t: int, n: int, c: float) -> str:
    """Apply decision 11's bars.

    :param kind: ``new``, or a regression kind (``record``, ``campaign``).
    :param t: Treatment passes.
    :param n: Sessions per arm (10, or 20 combined).
    :param c: Control passes (the campaign arm, or the record scaled to n).
    :returns: ``pass``, ``inconclusive``, ``inconclusive (reported)`` or ``fail``.
    """
    if kind == "new":
        floor, margin = (8, 3) if n <= 10 else (16, 6)
        short = max(floor - t, margin - (t - c))
    else:
        slack = 2 if n <= 10 else 4
        short = math.ceil((c - slack) - t)
    if short <= 0:
        return "pass"
    if n > 10:
        # Decision 11: a combined result still short is reported as
        # inconclusive, however far short it is.
        return "inconclusive (reported)"
    return "inconclusive" if short == 1 else "fail"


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


def main(argv: list[str]) -> int:
    """Print one line per scenario, then one per comm cell; or, with
    ``--voids``, the rows that still need a replacement.

    :param argv: manifest, bars, and optionally ``--comm FILE``; or ``--voids``
        then manifest and bars.
    :returns: 0.
    :raises SystemExit: On a void without a replacement, a bad ledger or a
        repeated manifest row.
    """
    voids = argv[:1] == ["--voids"]
    if voids:
        argv = argv[1:]
    manifest, bars = Path(argv[0]), Path(argv[1])
    repl = load_replacements(E / "replacements.tsv")
    bar = {r[0]: r for r in read_tsv(bars)}
    rows = manifest_rows(manifest)
    if voids:
        for arm, scen, _rep, proc, _budget in rows:
            got, last = resolve(arm, scen, proc, bar[scen][2], repl)
            if got in ("void", "indeterminate"):
                print(f"{arm}\t{scen}\t{last}\t{got}")
        return 0
    counts: dict[tuple[str, str], list[int]] = {}
    for arm, scen, _rep, proc, _budget in rows:
        got = standing(arm, scen, proc, bar[scen][2], repl)
        cell = counts.setdefault((scen, arm), [0, 0])
        cell[0] += got == "pass"
        cell[1] += 1
    for scen, row in bar.items():
        kind, record = row[1], row[3]
        t, n = counts.get((scen, "treatment"), [0, 0])
        cp, cn = counts.get((scen, "control"), [0, 0])
        if kind == "record":
            rp, rn = (int(x) for x in record.split("/"))
            c = rp * n / rn if n else 0.0
        else:
            c = float(cp)
        if n not in FULL:
            verdict = f"short (treatment {n})"
        elif kind != "record" and cn != n:
            verdict = f"short (control {cn})"
        else:
            verdict = judge(kind, t, n, c)
        print(f"{scen}\ttreatment {t}/{n}\tcontrol {cp}/{cn}\tbar-control {c:g}\t{verdict}")
    if "--comm" in argv:
        cells: dict[tuple[str, str], list[int]] = {}
        for arm, scen, _rep, flag, *_ in read_tsv(Path(argv[argv.index("--comm") + 1])):
            cell = cells.setdefault((scen, arm), [0, 0])
            cell[0] += flag == "yes"
            cell[1] += 1
        for (scen, arm), (clean, n) in sorted(cells.items()):
            if n not in FULL:
                verdict = f"short ({n})"
            else:
                verdict = judge("record", clean, n, float(n)) if arm == "treatment" else "-"
            print(f"comm {scen}\t{arm} clean {clean}/{n}\t{verdict}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
