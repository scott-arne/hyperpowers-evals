"""Tally the lanes cleanup campaigns from their launch logs, verdicts and transcripts.

Usage::

    python3 tally.py <evidence dir>

Only ``logs/lanes-<index>.log`` and ``logs/regression-<index>.log`` are read;
any other log name is ignored. Each log names its run on a ``run-id:`` line;
the verdict is ``<root>/results/<run-id>/verdict.json`` where ``<root>`` is
two levels above the evidence directory. A run is void when its verdict has no
post-phase checks, when no verdict exists, when the verdict cannot be read, or
when its log shows a root drifted: a ``pin:`` line with no matching clean
``post-pin:`` line, or a ``post-evals-pin:`` line that is missing, unreadable,
at another sha than ``evals-pin:``, or not clean. A non-void run passes a bar
only when the bar's check record passed; a missing record is a fail.

Lanes bars: ``paired``, ``overlap``, ``question``, ``refill`` and ``fix`` are
the ``check-lane-sequence --bar`` records of that name (a command that ends
with ``--bar <name>``); ``later`` needs the ``later`` record, the ancestry
record (the command naming ``merge-base --is-ancestor``) and the head record
(the command naming ``pass head=``: the commit Task 2's NEEDS_CONTEXT report
named holds ``def split_cents`` and not ``def format_price``); ``end`` needs
the ``finished`` record plus the post-phase ``git-branch main``, the
unittest, the ``files-exist``, the worktree-list and the module smoke records
(the ``python3 -c`` command importing ``inventory.report``). Regression
bars: ``list`` fails on any ``at first dispatch:`` or ``final list:``
reason; ``inprogress`` fails on a
``task <N>: no in-progress update`` reason. A failed record that is missing,
has no reason, or has any line that is not one of the four replay reason forms
(a checker crash, ``no transcript found``) fails both bars, except for the
fragment a cut detail ends in (see ``cut_reasons``). A detail that may have
been cut (499 or 500 characters after ``exit non-zero: ``) and holds no
``final list:`` reason also fails ``inprogress`` (see ``regression_bars``).

Each non-void run also reports two counts from the subagent transcripts in
its workspace home, ``<root>/results/workspaces/<run-id>/home`` (see
``red_counts``): ``red-git``, the git commands that restore files and can
destroy uncommitted work (``git restore`` without ``--staged`` or ``-S``,
``git stash``, ``git checkout ... -- <path>``), and ``red-copy``, the ``cp``
commands between the SDD scratch cache (``.cache/hyperpowers/``) and
elsewhere, the restore the implementer and fix-subagent prompts ask a RED
check to use instead. Each ``arm=`` line sums them over its non-void runs.
They are reported only and set no bar.
"""

import json
import re
import shlex
import sys
from pathlib import Path
from typing import Any

LANES_BARS = ("paired", "overlap", "question", "refill", "later", "fix", "end")
REGRESSION_BARS = ("list", "inprogress")
LOG_NAME = re.compile(r"^(?P<arm>lanes|regression)-(?P<index>\d+)\.log$")
# Anchored so ``check-todo-sequence: ...`` (a checker crash) is not read as a
# reason; only a line that begins with ``todo-sequence:`` counts.
REASON = re.compile(r"^(?:exit non-zero: )?todo-sequence:\s*(.*)$")
LIST_REASON = re.compile(r"^(?:at first dispatch:|final list:)")
PROGRESS_REASON = re.compile(r"^task \d+: no in-progress update between start and done$")
LATE_REASON = re.compile(r"^task \d+: not completed after done$")
# Anchored at the end: the head record also names ``--bar later`` and must
# not be read as the later bar's own record.
BAR_ARG = re.compile(r"--bar (\w+)\s*$")
# command-succeeds keeps the first 500 characters of the command's output
# after this prefix (src/check/fs-verbs.ts).
CUT_PREFIX = "exit non-zero: "
CUT_LENGTH = 500
FINAL_LIST = "final list:"
# shlex with ``punctuation_chars`` joins a run of ``();<>|&`` into one token
# (``&>``, ``>&``, ``>>``, ``<<<``, and ``;>`` in ``true;>f``); this splits such
# a token into Bash's operators, longest first, so ``&>`` is one redirection
# and not a ``&`` separator.
OPERATOR = re.compile(r"&&|\|\||\|&|;;|&>>|&>|<<<|<<|>>|<>|>&|<&|>\||[<>]\(|[();<>|&]")
PUNCTUATION = frozenset("();<>|&")
SCRATCH = ".cache/hyperpowers/"
Run = tuple[str, dict[str, str], str | None]


def run_id(log: Path) -> str | None:
    """Read the run id from a launch log.

    :param log: A ``logs/<arm>-<index>.log`` file.
    :returns: The ``run-id:`` value, or None when the log has none.
    """
    match = re.search(r"^run-id: (\S+)\s*$", log.read_text(), re.MULTILINE)
    return match.group(1) if match else None


def commands(line: str) -> list[list[str]]:
    """Split one line of a Bash command string into its simple commands.

    A line that does not lex (an unclosed quote, as in a heredoc body) falls
    back to a whitespace split as one command.

    :param line: One line of a Bash tool call's ``command``.
    :returns: Each command's words, split at ``&&``, ``||``, ``;``, ``|``,
        ``&``, the other control operators, ``(``, ``)`` and a process
        substitution's ``<(`` or ``>(``; a redirection's operator and its one
        target word are left out, and the words on either side of it kept.
    """
    lexer = shlex.shlex(line, posix=True, punctuation_chars=True)
    # Keeps ``$HOME/...`` one word rather than ``$`` and ``HOME/...``.
    lexer.wordchars += "$%{}"
    try:
        words = list(lexer)
    except ValueError:
        return [line.split()]
    out: list[list[str]] = [[]]
    target = False
    for word in words:
        # An empty quoted argument (``sed -i ''``) lexes as an empty word, and
        # a quoted ``"<msg>"`` as a word holding letters: neither is an operator.
        if not word or not set(word) <= PUNCTUATION:
            if target:
                target = False
            else:
                out[-1].append(word)
            continue
        for op in OPERATOR.findall(word):
            # A process substitution, subshell or command substitution runs
            # its own command, so ``<(`` and ``(`` separate like ``;``.
            if op.endswith("(") or not ("<" in op or ">" in op):
                out.append([])
                target = False
            else:
                # ``2>/dev/null`` lexes as ``2``, ``>``, ``/dev/null``.
                if out[-1] and out[-1][-1].isdigit():
                    out[-1].pop()
                target = True
    return [c for c in out if c]


def red_git(words: list[str]) -> bool:
    """Tell whether a command restores files by a git form the RED rule discourages."""
    if words[:1] != ["git"]:
        return False
    rest = words[3:] if words[1:2] == ["-C"] else words[1:]
    if not rest:
        return False
    sub, args = rest[0], rest[1:]
    staged_only = "--staged" in args or "-S" in args
    return (sub == "restore" and not staged_only) or sub == "stash" or (sub == "checkout" and "--" in args)


def red_copy(words: list[str]) -> bool:
    """Tell whether a command copies between the SDD scratch cache and elsewhere."""
    if words[:1] != ["cp"]:
        return False
    paths = [w for w in words[1:] if not w.startswith("-")]
    return any(SCRATCH in p for p in paths) and any(SCRATCH not in p for p in paths)


def red_counts(workspace_home: Path) -> tuple[int, int]:
    """Count a run's RED-restore commands in its subagent transcripts.

    Implementers and fix subagents are subagents, so only
    ``<workspace_home>/.claude/projects/*/*/subagents/*.jsonl`` is read, and
    in it only the ``command`` of ``Bash`` tool calls in assistant messages.
    Each simple command in a compound command string counts once.

    :param workspace_home: The run's ``results/workspaces/<run-id>/home``.
    :returns: ``(red-git, red-copy)``: commands running ``git restore``
        without ``--staged`` or ``-S``, ``git stash``, or ``git checkout`` with a
        ``--`` separator (each optionally after ``git -C <dir>``); and ``cp``
        commands with one path argument under ``.cache/hyperpowers/`` and
        another outside it.
    """
    git = copy = 0
    for transcript in sorted(workspace_home.glob(".claude/projects/*/*/subagents/*.jsonl")):
        for raw in transcript.read_text(errors="replace").splitlines():
            try:
                entry: Any = json.loads(raw)
            except ValueError:
                continue
            if not isinstance(entry, dict) or entry.get("type") != "assistant":
                continue
            message = entry.get("message")
            content = message.get("content") if isinstance(message, dict) else None
            for block in content if isinstance(content, list) else []:
                if not (isinstance(block, dict) and block.get("type") == "tool_use" and block.get("name") == "Bash"):
                    continue
                tool_input = block.get("input")
                command = tool_input.get("command") if isinstance(tool_input, dict) else None
                if not isinstance(command, str):
                    continue
                for line in command.splitlines():
                    for words in commands(line):
                        git += red_git(words)
                        copy += red_copy(words)
    return git, copy


def drift(log: Path) -> str | None:
    """Detect arm-root or evals-root drift from a launch log's pin lines.

    :param log: A ``logs/<arm>-<index>.log`` file.
    :returns: What drifted, or None when the arm root held (no ``pin:`` line,
        or a matching clean ``post-pin:`` line) and the ``post-evals-pin:``
        line matches ``evals-pin:`` and is clean.
    """
    text = log.read_text()
    pin = re.search(r"^pin: (\S+)\s*$", text, re.MULTILINE)
    if pin is not None:
        post = re.search(r"^post-pin: (\S+)(?: clean=(\S+))?\s*$", text, re.MULTILINE)
        if post is None:
            return "no post-pin"
        if post.group(1) == "unreadable":
            return "unreadable"
        if post.group(1) != pin.group(1):
            return f"post-pin {post.group(1)[:7]} != pin {pin.group(1)[:7]}"
        if post.group(2) != "yes":
            return "dirty"
    # Unlike the arm pin, the evals pin is required: every log this launcher
    # writes carries both evals lines.
    evals_pin = re.search(r"^evals-pin: (\S+)\s*$", text, re.MULTILINE)
    evals_post = re.search(r"^post-evals-pin: (\S+)(?: clean=(\S+))?\s*$", text, re.MULTILINE)
    if evals_post is None:
        return "no post-evals-pin"
    if evals_post.group(1) == "unreadable":
        return "evals unreadable"
    if evals_pin is None or evals_post.group(1) != evals_pin.group(1):
        found = evals_pin.group(1)[:7] if evals_pin else "-"
        return f"post-evals-pin {evals_post.group(1)[:7]} != evals-pin {found}"
    if evals_post.group(2) != "yes":
        return "evals dirty"
    return None


def reasons(detail: str | None) -> list[str]:
    """List the todo-sequence reasons in a check's detail.

    The runner prefixes the command output with ``exit non-zero: ``. A line
    that begins with ``todo-sequence:`` (after that prefix) yields its text;
    any other non-empty line is kept whole so it fails to match a recognized
    form.

    :param detail: The check record's detail text.
    :returns: The non-empty reasons, in order.
    """
    found = []
    for line in (detail or "").splitlines():
        match = REASON.match(line)
        text = (match.group(1) if match else line.removeprefix("exit non-zero: ")).strip()
        if text:
            found.append(text)
    return found


def recognized(reason: str) -> bool:
    """Tell whether a reason is one of the four forms the replay emits."""
    return any(p.match(reason) for p in (LIST_REASON, PROGRESS_REASON, LATE_REASON))


def cut_reasons(detail: str | None) -> tuple[list[str], bool]:
    """List a detail's reasons, dropping the fragment a cut can leave.

    ``command-succeeds`` keeps 500 characters of output, so a long failure's
    last line can be a fragment that matches no reason form. The replay
    prints every ``task <N>:`` reason before any ``final list:`` reason, so
    the fragment hid no in-progress reason when its text is a non-empty
    prefix of ``final list:`` or a ``final list:`` reason comes before it;
    such a fragment is dropped. Any other fragment is kept as an
    unrecognized reason, including one with no text (the cut fell just after
    a line's ``todo-sequence:`` prefix), which could have been any reason.

    :param detail: The check record's detail text.
    :returns: ``(reasons, dropped)``. The rule applies only when the body
        after ``exit non-zero: `` is exactly 500 characters and its last line
        is not a recognized reason; otherwise this is ``reasons(detail)``.
    """
    found = reasons(detail)
    if not isinstance(detail, str) or not detail.startswith(CUT_PREFIX):
        return found, False
    if len(detail) - len(CUT_PREFIX) != CUT_LENGTH:
        return found, False
    head, _, last = detail.rpartition("\n")
    tail = reasons(last)
    text = tail[0] if tail else ""
    if text and recognized(text):
        return found, False
    before = reasons(head)
    if (text and FINAL_LIST.startswith(text)) or any(r.startswith(FINAL_LIST) for r in before):
        return before, True
    return [*before, text or last], False


def passed(rec: dict[str, Any] | None) -> bool:
    """Tell whether a check record exists and passed."""
    return rec is not None and rec.get("passed") is True


def find(post: list[dict[str, Any]], check: str, needle: str) -> dict[str, Any] | None:
    """Find the first post-phase record of ``check`` with ``needle`` in an arg."""
    for rec in post:
        if rec.get("check") == check and any(needle in a for a in rec.get("args", [])):
            return rec
    return None


def lanes_bars(post: list[dict[str, Any]]) -> dict[str, str]:
    """Score the lanes bars from a run's post-phase records."""
    def bar(name: str) -> dict[str, Any] | None:
        for rec in post:
            if rec.get("check") != "command-succeeds":
                continue
            for arg in rec.get("args", []):
                if "check-lane-sequence" in arg and (m := BAR_ARG.search(arg)) and m.group(1) == name:
                    return rec
        return None

    end = [
        bar("finished"),
        find(post, "git-branch", "main"),
        find(post, "command-succeeds", "python3 -m unittest discover -s tests"),
        next((r for r in post if r.get("check") == "files-exist"), None),
        find(post, "command-succeeds", "git worktree list"),
        find(post, "command-succeeds", "from inventory.report import report"),
    ]
    scores = {name: bar(name) for name in ("paired", "overlap", "question", "refill", "fix")}
    result = {name: "pass" if passed(rec) else "fail" for name, rec in scores.items()}
    # The head record shows the question came after Task 2's first commit
    # (split_cents) and before its second (format_price); the ancestry record
    # shows those reached main as two commits in that order. The head record
    # also names ``def split_cents``, so each is found by a needle only it
    # carries.
    later = [
        bar("later"),
        find(post, "command-succeeds", "merge-base --is-ancestor"),
        find(post, "command-succeeds", "pass head="),
    ]
    result["later"] = "pass" if all(passed(r) for r in later) else "fail"
    result["end"] = "pass" if all(passed(r) for r in end) else "fail"
    return result


def regression_bars(post: list[dict[str, Any]]) -> dict[str, str]:
    """Score the regression bars from a run's post-phase records.

    A detail whose body after ``exit non-zero: `` is 499 or 500 characters
    may have been cut (a cut that ends on a whole line loses its newline,
    leaving 499). The replay prints ``final list:`` last, so when such a
    detail shows no ``final list:`` reason, whole or as a dropped prefix
    fragment, ``task <N>:`` reasons could sit beyond the cut and
    ``inprogress`` fails.
    """
    rec = find(post, "command-succeeds", "check-todo-sequence")
    if passed(rec):
        return {"list": "pass", "inprogress": "pass"}
    detail = rec.get("detail") if rec else None
    found, dropped = cut_reasons(detail)
    # Fail closed: a missing record, no reason, or any unrecognized line (a
    # checker crash, "no transcript found") fails both bars. Among recognized
    # reasons, "not completed after done" is not list content and fails neither.
    if not found or not all(recognized(r) for r in found):
        return {"list": "fail", "inprogress": "fail"}
    # A dropped fragment followed every task reason, so it was list content.
    list_fail = dropped or any(LIST_REASON.match(r) for r in found)
    progress_fail = any(PROGRESS_REASON.match(r) for r in found)
    if isinstance(detail, str) and detail.startswith(CUT_PREFIX):
        cut = len(detail) - len(CUT_PREFIX) in (CUT_LENGTH - 1, CUT_LENGTH)
        # A dropped fragment is a visible (partial) final list.
        if cut and not dropped and not any(r.startswith(FINAL_LIST) for r in found):
            progress_fail = True
    return {"list": "fail" if list_fail else "pass", "inprogress": "fail" if progress_fail else "pass"}


def read_run(root: Path, arm: str, log: Path) -> Run:
    """Read one run's verdict and score its bars.

    :param root: The evals root holding ``results/``.
    :param arm: ``lanes`` or ``regression``.
    :param log: The run's launch log.
    :returns: ``(run id or -, bar scores, void reason)``. The scores are empty
        and the reason is ``-`` or a description when the run is void.
    """
    rid = run_id(log)
    verdict = root / "results" / (rid or "") / "verdict.json"
    if rid is None or not verdict.exists():
        return (rid or "-", {}, "-")
    found = drift(log)
    try:
        data: Any = json.loads(verdict.read_text())
    except (OSError, ValueError):
        data = None
    if not isinstance(data, dict):
        return (rid, {}, "corrupt verdict.json")
    checks = data.get("checks")
    # A malformed checks field is no post checks: the run is void, as the
    # mirror voids a verdict with none.
    post = [
        c
        for c in (checks if isinstance(checks, list) else [])
        if isinstance(c, dict) and c.get("phase") == "post"
    ]
    if found is not None:
        return (rid, {}, f"drift: {found}")
    if not post:
        return (rid, {}, "-")
    return (rid, lanes_bars(post) if arm == "lanes" else regression_bars(post), None)


def report(evidence: Path) -> list[str]:
    """Build the tally lines for an evidence directory.

    :param evidence: ``<root>/evidence/<slug>``.
    :returns: One ``run=`` line per run, then one ``arm=`` line per arm;
        non-void ``run=`` lines and ``arm=`` lines end with
        ``red-git=<n> red-copy=<n>``.
    """
    root = evidence.parent.parent
    arms: dict[str, list[tuple[int, Path]]] = {"lanes": [], "regression": []}
    for log in (evidence / "logs").glob("*.log"):
        match = LOG_NAME.match(log.name)
        if match:
            arms[match["arm"]].append((int(match["index"]), log))
    run_lines: list[str] = []
    arm_lines: list[str] = []
    for arm, bars in (("lanes", LANES_BARS), ("regression", REGRESSION_BARS)):
        if not arms[arm]:
            continue
        runs = [read_run(root, arm, log) for _, log in sorted(arms[arm])]
        git = copy = 0
        for rid, scores, void in runs:
            if void is not None:
                run_lines.append(f"run={rid} arm={arm} void reason={void}")
                continue
            run_git, run_copy = red_counts(root / "results" / "workspaces" / rid / "home")
            git += run_git
            copy += run_copy
            run_bars = " ".join(f"{b}={scores[b]}" for b in bars)
            run_lines.append(f"run={rid} arm={arm} {run_bars} red-git={run_git} red-copy={run_copy}")
        live = [r for r in runs if r[2] is None]
        counts = " ".join(f"{b}={sum(r[1][b] == 'pass' for r in live)}/{len(live)}" for b in bars)
        arm_lines.append(f"arm={arm} runs={len(runs)} void={len(runs) - len(live)} {counts} red-git={git} red-copy={copy}")
    return run_lines + arm_lines


def main(argv: list[str]) -> int:
    """Print the tally for the evidence directory named in ``argv``.

    :param argv: Command-line arguments after the program name.
    :returns: Process exit status.
    """
    if len(argv) != 1:
        print("usage: tally.py <evidence dir>", file=sys.stderr)
        return 2
    print("\n".join(report(Path(argv[0]).resolve())))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
