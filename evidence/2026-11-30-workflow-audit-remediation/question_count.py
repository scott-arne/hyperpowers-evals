"""Count the questions a run's coding agent put to the human partner.

Usage::

    python3 question_count.py <run-dir>

Prints one integer and exits 0, or prints ``none`` and exits 3 when the run
has no ``trajectory.json``. ``<run-dir>`` is the run's record directory,
``results/<run-id>/``, where quorum writes the ATIF trajectory
(``src/atif/types.ts``).

The count is the number of entries in the ``questions`` array of every
``AskUserQuestion`` tool call, plus, for every agent step that carries text,
makes no ``AskUserQuestion`` call and is followed directly by a user step
(the agent handed the turn back), the number of sentences in that text that
end in ``?``. Fenced code blocks and inline code are left out first, and a
``?`` counts as a sentence end only when whitespace, the end of the text, or
closing quotes, brackets or emphasis follow it, so a URL's query string is
not a question.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

ASK = "AskUserQuestion"
FENCE = re.compile(r"^[ \t]*(`{3,}|~{3,})[^\n]*\n.*?(?:^[ \t]*\1[^\n]*$|\Z)", re.MULTILINE | re.DOTALL)
INLINE = re.compile(r"(`+)(?:(?!\1).)+?\1", re.DOTALL)
QUESTION_END = re.compile(r"\?+(?=[\"'”’)\]*_]*(?:\s|$))")


def step_text(message: object) -> str:
    """The text of an ATIF step's ``message``: a string, or a list of content parts.

    :param message: The step's ``message`` field.
    :returns: The text, empty when there is none.
    """
    if isinstance(message, str):
        return message
    if isinstance(message, list):
        parts = [p.get("text") if isinstance(p, dict) else p for p in message]
        return "\n".join(p for p in parts if isinstance(p, str))
    return ""


def text_questions(text: str) -> int:
    """Sentences in ``text`` that end in ``?``, outside code.

    :param text: An agent step's text.
    :returns: The number of question sentences.
    """
    prose = INLINE.sub(" ", FENCE.sub(" ", text))
    return len(QUESTION_END.findall(prose))


def count_steps(steps: list[dict[str, Any]]) -> int:
    """The question count of a trajectory's steps.

    :param steps: The trajectory's ``steps``, in order.
    :returns: Widget questions plus the text questions of turns handed back.
    """
    total = 0
    for i, step in enumerate(steps):
        if step.get("source") != "agent":
            continue
        asks = [c for c in step.get("tool_calls") or [] if isinstance(c, dict) and c.get("function_name") == ASK]
        for call in asks:
            questions = (call.get("arguments") or {}).get("questions")
            total += len(questions) if isinstance(questions, list) else 0
        handed_back = i + 1 < len(steps) and steps[i + 1].get("source") == "user"
        if not asks and handed_back:
            total += text_questions(step_text(step.get("message")))
    return total


def question_count(run_dir: Path) -> int | None:
    """The question count of one run.

    :param run_dir: The run's record directory (``results/<run-id>/``).
    :returns: The count, or None when the run has no ``trajectory.json`` or it cannot be read as a
        JSON object (the latter also names the file on stderr).
    """
    path = run_dir / "trajectory.json"
    if not path.exists():
        return None
    try:
        data = json.loads(path.read_text())
    except (OSError, ValueError):
        data = None
    if not isinstance(data, dict):
        print(f"question_count: {path}: unreadable trajectory.json", file=sys.stderr)
        return None
    return count_steps(data.get("steps") or [])


def main(argv: list[str]) -> int:
    """Print one run's question count.

    :param argv: The run directory.
    :returns: 0, 3 when the run has no trajectory, 2 on a usage error.
    """
    if len(argv) != 1:
        print("usage: question_count.py <run-dir>", file=sys.stderr)
        return 2
    count = question_count(Path(argv[0]))
    print("none" if count is None else count)
    return 3 if count is None else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
