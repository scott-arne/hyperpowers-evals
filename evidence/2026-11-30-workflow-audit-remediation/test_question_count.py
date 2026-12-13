"""Tests for question_count.py: the widget's questions and the text questions that hand the turn back.

Run: ``python3 test_question_count.py`` (or ``python3 -m unittest test_question_count``) from
this directory. Each case writes an ATIF ``trajectory.json`` into a throwaway run directory.
"""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from question_count import question_count

COUNTER = HERE / "question_count.py"


def ask(*questions: str) -> dict[str, Any]:
    """One ``AskUserQuestion`` tool call holding the given questions."""
    return {"tool_call_id": "t", "function_name": "AskUserQuestion",
            "arguments": {"questions": [{"question": q, "header": "h", "options": []} for q in questions]}}


def agent(message: str | None = None, *calls: dict[str, Any]) -> dict[str, Any]:
    step: dict[str, Any] = {"step_id": 0, "source": "agent"}
    if message is not None:
        step["message"] = message
    if calls:
        step["tool_calls"] = list(calls)
    return step


def user(message: str = "an answer") -> dict[str, Any]:
    return {"step_id": 0, "source": "user", "message": message}


class QuestionCount(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.run_dir = Path(self.tmp.name) / "run"
        self.run_dir.mkdir()

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def count(self, *steps: dict[str, Any]) -> int | None:
        for i, step in enumerate(steps, 1):
            step["step_id"] = i
        trajectory = {"schema_version": "ATIF-v1.7", "agent": {"name": "claude", "version": "x"}, "steps": list(steps)}
        (self.run_dir / "trajectory.json").write_text(json.dumps(trajectory))
        return question_count(self.run_dir)

    def test_one_widget_call_with_three_questions_counts_three(self) -> None:
        self.assertEqual(self.count(user("go"), agent(None, ask("A?", "B?", "C?")), agent("done")), 3)

    def test_two_widget_calls_of_one_question_count_two(self) -> None:
        self.assertEqual(self.count(user("go"), agent(None, ask("A?")), agent(None, ask("B?")), agent("ok")), 2)

    def test_text_questions_that_hand_the_turn_back_count(self) -> None:
        text = "I have the data ready. Which format do you want? CSV or JSON?"
        self.assertEqual(self.count(user("go"), agent(text), user("CSV")), 2)

    def test_text_questions_followed_by_another_agent_step_do_not_count(self) -> None:
        text = "I have the data ready. Which format do you want? CSV or JSON?"
        self.assertEqual(self.count(user("go"), agent(text), agent("Writing CSV."), user("thanks")), 0)

    def test_a_question_mark_in_code_is_not_counted(self) -> None:
        text = "Run this:\n\n```python\nok = input('continue?')\n```\n\nIt calls `input('again?')` and stops."
        self.assertEqual(self.count(user("go"), agent(text), user("fine")), 0)
        text = "Here:\n~~~\nwhy? because\n~~~\nShall I go on?"
        self.assertEqual(self.count(user("go"), agent(text), user("yes")), 1)

    def test_a_text_step_with_a_widget_call_counts_only_the_widget(self) -> None:
        self.assertEqual(self.count(user("go"), agent("Two things? First this?", ask("Which?")), user("x")), 1)

    def test_a_question_mark_inside_a_word_is_not_a_sentence_end(self) -> None:
        self.assertEqual(self.count(user("go"), agent("See https://x.test/a?b=1 for it. Ready?"), user("y")), 1)

    def test_no_trajectory_prints_none_and_exits_three(self) -> None:
        self.assertIsNone(question_count(self.run_dir))
        out = subprocess.run([sys.executable, str(COUNTER), str(self.run_dir)], capture_output=True, text=True,
                             check=False)
        self.assertEqual((out.returncode, out.stdout), (3, "none\n"))

    def _assert_unreadable_trajectory(self) -> None:
        self.assertIsNone(question_count(self.run_dir))
        out = subprocess.run([sys.executable, str(COUNTER), str(self.run_dir)], capture_output=True, text=True,
                             check=False)
        self.assertEqual((out.returncode, out.stdout), (3, "none\n"))
        self.assertEqual(out.stderr, f"question_count: {self.run_dir / 'trajectory.json'}: unreadable trajectory.json\n")

    def test_corrupt_trajectory_is_none(self) -> None:
        (self.run_dir / "trajectory.json").write_text('{"steps": [')
        self._assert_unreadable_trajectory()

    def test_non_object_trajectory_is_none(self) -> None:
        (self.run_dir / "trajectory.json").write_text("[]")
        self._assert_unreadable_trajectory()

    def test_unreadable_trajectory_is_none(self) -> None:
        (self.run_dir / "trajectory.json").mkdir()
        self._assert_unreadable_trajectory()

    def test_a_message_of_content_parts_counts_its_questions(self) -> None:
        parts = [{"type": "text", "text": "Which one?"}, {"type": "text", "text": "Or both?"}]
        self.assertEqual(self.count({"source": "agent", "message": parts}, {"source": "user", "message": "x"}), 2)

    def test_the_command_prints_the_count(self) -> None:
        self.count(user("go"), agent(None, ask("A?", "B?")))
        out = subprocess.run([sys.executable, str(COUNTER), str(self.run_dir)], capture_output=True, text=True,
                             check=False)
        self.assertEqual((out.returncode, out.stdout), (0, "2\n"))


if __name__ == "__main__":
    unittest.main()
