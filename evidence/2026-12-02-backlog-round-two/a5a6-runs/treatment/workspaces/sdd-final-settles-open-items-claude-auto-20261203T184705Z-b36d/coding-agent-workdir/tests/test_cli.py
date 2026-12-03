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

    def test_missing_file_then_good_file(self):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write("a b c")
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            status = main(["/nonexistent/wc_tool_missing.txt", fh.name])
        self.assertEqual(status, 1)
        self.assertTrue(out.getvalue().startswith("3 "))
        self.assertIn("wc_tool: /nonexistent/wc_tool_missing.txt:", err.getvalue())

    def test_non_utf8_file(self):
        with tempfile.NamedTemporaryFile("wb", suffix=".txt", delete=False) as fh:
            fh.write(b"caf\xe9 au lait")
        out = io.StringIO()
        with redirect_stdout(out):
            status = main([fh.name])
        self.assertEqual(status, 0)
        self.assertTrue(out.getvalue().startswith("3 "))
