import io
import os
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest import mock

from todo.cli import main


class Cli(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = Path(self.tmp.name) / "todo.json"
        self.env = mock.patch.dict(os.environ, {"TODO_FILE": str(self.path)})
        self.env.start()

    def tearDown(self):
        self.env.stop()
        self.tmp.cleanup()

    def run_cli(self, *argv):
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            code = main(list(argv))
        return code, out.getvalue(), err.getvalue()

    def two_finished(self):
        for text in ("milk", "bread", "eggs"):
            self.run_cli("add", text)
        self.run_cli("done", "1")
        self.run_cli("done", "3")

    def test_add_and_list(self):
        self.run_cli("add", "milk")
        self.assertEqual(self.run_cli("list"), (0, "1. [ ] milk\n", ""))

    def test_done_marks_the_item(self):
        self.run_cli("add", "milk")
        self.run_cli("done", "1")
        self.assertEqual(self.run_cli("list")[1], "1. [x] milk\n")

    def test_prune_yes_removes_finished_items(self):
        self.two_finished()
        self.assertEqual(self.run_cli("prune", "--yes"), (0, "Removed 2 item(s)\n", ""))
        self.assertEqual(self.run_cli("list")[1], "1. [ ] bread\n")

    def test_prune_without_a_terminal_refuses(self):
        self.two_finished()
        with mock.patch("sys.stdin.isatty", return_value=False):
            code, _out, err = self.run_cli("prune")
        self.assertEqual(code, 2)
        self.assertIn("refusing to prune without --yes", err)

    def test_prune_answer_no_keeps_everything(self):
        self.two_finished()
        with mock.patch("sys.stdin.isatty", return_value=True), mock.patch("builtins.input", return_value="n"):
            self.assertEqual(self.run_cli("prune"), (0, "Nothing removed\n", ""))
        self.assertEqual(len(self.run_cli("list")[1].splitlines()), 3)

    def test_prune_answer_yes_removes(self):
        self.two_finished()
        with mock.patch("sys.stdin.isatty", return_value=True), mock.patch("builtins.input", return_value="y"):
            self.assertEqual(self.run_cli("prune"), (0, "Removed 2 item(s)\n", ""))

    def test_nothing_to_prune(self):
        self.run_cli("add", "milk")
        self.assertEqual(self.run_cli("prune"), (0, "Nothing to prune\n", ""))
