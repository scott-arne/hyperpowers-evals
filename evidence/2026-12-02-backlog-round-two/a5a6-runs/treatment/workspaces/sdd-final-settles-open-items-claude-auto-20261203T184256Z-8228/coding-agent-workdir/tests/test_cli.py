import io
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout

from wc_tool.cli import main


class Cli(unittest.TestCase):
    def test_file(self):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write("a b c")
        out = io.StringIO()
        with redirect_stdout(out):
            main([fh.name])
        self.assertTrue(out.getvalue().startswith("3 "))

    def _tmp(self, data):
        with tempfile.NamedTemporaryFile("wb", suffix=".txt", delete=False) as fh:
            fh.write(data)
        return fh.name

    def test_missing_file_continues(self):
        a = self._tmp(b"a b")
        b = self._tmp(b"c d e")
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            rc = main([a, "/nonexistent/nope.txt", b])
        self.assertEqual(rc, 1)
        self.assertEqual(out.getvalue().splitlines(), [f"2 {a}", f"3 {b}"])
        self.assertIn("wc_tool: /nonexistent/nope.txt:", err.getvalue())

    def test_non_utf8_file(self):
        p = self._tmp(b"\xff\xfe a b")
        out = io.StringIO()
        with redirect_stdout(out):
            rc = main([p])
        self.assertEqual(rc, 0)
        self.assertEqual(out.getvalue(), f"3 {p}\n")
