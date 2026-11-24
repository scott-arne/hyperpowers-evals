import io
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from unittest import mock

from wc_tool.cli import main


class Cli(unittest.TestCase):
    def test_file(self):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write("a b c")
        out = io.StringIO()
        with redirect_stdout(out):
            main([fh.name])
        self.assertTrue(out.getvalue().startswith("3 "))

    def test_missing_file_continues(self):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write("a b c")
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            code = main(["/nonexistent/missing.txt", fh.name])
        self.assertEqual(out.getvalue(), f"3 {fh.name}\n")
        self.assertIn("wc_tool: /nonexistent/missing.txt:", err.getvalue())
        self.assertEqual(code, 1)

    def test_stdin(self):
        out = io.StringIO()
        with mock.patch("sys.stdin", io.StringIO("a b c")), redirect_stdout(out):
            code = main([])
        self.assertEqual(out.getvalue(), "3\n")
        self.assertEqual(code, 0)
