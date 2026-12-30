"""List what this campaign's sessions said or were refused, for reading by hand.

Usage::

    python3 transcripts.py early|refused --results DIR [--logs DIR]... [ARM.SCENARIO]...

``early`` lists, for each session, what it told or asked the user before it
loaded ``using-git-worktrees``: every sentence of a question, an option's label
and its description, and each sentence of a message or of narration with a word
that a branch, a worktree or the spec could be named by. ``narration`` is what
Claude Code records as thinking and prints while it works, so the user can read
it. A session that never loads the skill is listed to its end, with ``never
loaded``. Nothing is classified: README.md says what settling the branch early
is, and each line is read against it.

``refused`` lists each Bash command that Claude Code refused because it left
the session's own worktree, and ends with the number of sessions that had one.
Being a count, it leaves out the uncounted sessions, ``s1`` to ``s9``.

A line starts with the step's number in the trajectory. Without ``--logs`` every
round beside this script is read, and without ``ARM.SCENARIO``, such as
``treatment.workspace-spec-other-branch``, every row.

Exits 1 when a session's trajectory is missing or cannot be read, naming the
log, after listing the others, and when a named row has no log.
"""

import argparse
import json
import re
import sys
from collections.abc import Iterator
from pathlib import Path
from typing import Any

from tally import HERE, LOG_NAME, RUN_ID, Session, TallyError, rounds

SKILL = "using-git-worktrees"
REFUSED = "must stay in its own worktree"
# Matched where a word starts, so that "branches" and "feature_branch" count. A
# word too many costs one more line to read; a word missed is not seen again.
CANDIDATE = re.compile(r"(?<![a-z])(?:branch|worktree|checkout|main|workspace|where|spec|commit|feature/)", re.IGNORECASE)
# A blank line, a heading or a list item ends a sentence that has no full stop.
BLOCK = re.compile(r"\n\s*\n|\n(?=\s*(?:[-*#|>]|\d+\.)\s*)")
SENTENCE_END = re.compile(r"(?<=[.!?])\s+(?=[^a-z\s])")
LIST_NUMBER = re.compile(r"\d+\.")

Step = dict[str, Any]


def sentences(text: str) -> list[str]:
    """The sentences of a text, each on one line."""
    found: list[str] = []
    for block in BLOCK.split(text):
        for sentence in SENTENCE_END.split(" ".join(block.split())):
            if found and LIST_NUMBER.fullmatch(found[-1]):
                found[-1] += f" {sentence}"
            elif sentence:
                found.append(sentence)
    return found


def text_of(content: object) -> str:
    """The text of a message or a tool result, which can be a list of blocks."""
    if isinstance(content, list):
        return "\n".join(str(block.get("text") or "") for block in content if isinstance(block, dict))
    return str(content or "")


def asked(arguments: Step) -> Iterator[tuple[str, str]]:
    """The parts of an ``AskUserQuestion`` call that the user reads."""
    for question in arguments["questions"]:
        yield "question", question["question"]
        for option in question.get("options") or []:
            yield "label", option["label"]
            yield "description", option.get("description") or ""


def early_lines(steps: list[Step]) -> list[str]:
    """What one session said to the user before it loaded the skill."""
    lines: list[str] = []
    for step in steps:
        if step["source"] != "agent":
            continue
        said = [
            (part, sentence)
            for part, key in (("narration", "reasoning_content"), ("message", "message"))
            for sentence in sentences(text_of(step.get(key)))
            if CANDIDATE.search(sentence)
        ]
        loaded = False
        for call in step.get("tool_calls") or []:
            name, arguments = call["function_name"], call["arguments"]
            if name == "Skill" and str(arguments.get("skill")).endswith(SKILL):
                loaded = True
                break
            if name == "AskUserQuestion":
                said += [(part, s) for part, text in asked(arguments) for s in sentences(text)]
        lines += [f"{step['step_id']} {part}: {sentence}" for part, sentence in said]
        if loaded:
            return lines
    return [*lines, "never loaded"]


def refused_lines(steps: list[Step]) -> list[str]:
    """The Bash commands of one session that Claude Code refused."""
    lines: list[str] = []
    for step in steps:
        results = (step.get("observation") or {}).get("results") or []
        for call in step.get("tool_calls") or []:
            answers = [r for r in results if r.get("source_call_id", call["tool_call_id"]) == call["tool_call_id"]]
            if call["function_name"] == "Bash" and any(REFUSED in text_of(r.get("content")) for r in answers):
                lines.append(f"{step['step_id']} {' '.join(call['arguments']['command'].split())}")
    return lines


def select(directories: list[Path], names: list[str]) -> list[tuple[Path, Session]]:
    """The logs of the named rows, by round, row and index, uncounted ones last.

    :raises TallyError: When a directory, or a named row's log, is not there.
    """
    chosen: list[tuple[Path, Session]] = []
    for directory in directories:
        if not directory.is_dir():
            raise TallyError(f"{directory}: no such directory")
        here: list[tuple[Path, Session]] = []
        for log in directory.glob("*.log"):
            name = LOG_NAME.fullmatch(log.name)
            if not name:
                raise TallyError(f"{log}: not a name launch.sh writes")
            if not names or f"{name['arm']}.{name['scenario']}" in names:
                here.append((log, Session(log.name, name["arm"], name["scenario"], name["index"])))
        here.sort(key=lambda pair: (pair[1].scenario, pair[1].arm, pair[1].index.startswith("s"), pair[1].order))
        chosen += here
    found = {f"{session.arm}.{session.scenario}" for _, session in chosen}
    if absent := [name for name in names if name not in found]:
        raise TallyError(f"no log of {', '.join(absent)}")
    return chosen


def read_steps(log: Path, results: Path) -> list[Step]:
    """The steps of the session that a log names.

    :raises TallyError: When the log names no run or the run has no trajectory.
    """
    run = RUN_ID.search(log.read_text(encoding="utf-8", errors="replace"))
    if not run:
        raise TallyError(f"{log}: names no run")
    path = results / run[1] / "trajectory.json"
    if not path.exists():
        raise TallyError(f"{log}: no {path}")
    steps: list[Step] = json.loads(path.read_text(encoding="utf-8"))["steps"]
    return steps


def main(argv: list[str]) -> int:
    """Print one mode's list.

    :param argv: The command line's arguments.
    :returns: 0, or 1 when a session or a named row could not be read.
    """
    parser = argparse.ArgumentParser(description="List what the campaign's sessions said or were refused.")
    parser.add_argument("mode", choices=("early", "refused"))
    parser.add_argument("names", nargs="*", metavar="ARM.SCENARIO")
    parser.add_argument("--results", type=Path, required=True)
    parser.add_argument("--logs", type=Path, action="append")
    args = parser.parse_intermixed_args(argv)
    try:
        chosen = select(args.logs or rounds(HERE), args.names)
    except TallyError as error:
        print(f"transcripts: {error}", file=sys.stderr)
        return 1
    if args.mode == "refused":
        chosen = [(log, session) for log, session in chosen if not session.index.startswith("s")]
    status = read = with_lines = 0
    for log, _ in chosen:
        try:
            steps = read_steps(log, args.results)
            lines = early_lines(steps) if args.mode == "early" else refused_lines(steps)
        except TallyError as error:
            print(f"transcripts: {error}", file=sys.stderr)
            status = 1
            continue
        except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
            print(f"transcripts: {log}: its trajectory cannot be read: {error!r}", file=sys.stderr)
            status = 1
            continue
        read += 1
        with_lines += bool(lines)
        if lines or args.mode == "early":
            print("\n    ".join([f"{log.parent.name}/{log.name}", *lines]))
    if args.mode == "refused":
        print(f"refused in {with_lines} of {read} sessions")
    return status


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
