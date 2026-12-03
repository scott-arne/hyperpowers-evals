import io
import os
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

    def test_missing_file_among_several(self):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write("a b c")
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            status = main(["/nonexistent/file.txt", fh.name])
        os.unlink(fh.name)
        self.assertEqual(status, 1)
        self.assertIn(f"3 {fh.name}", out.getvalue())
        self.assertIn("wc_tool: /nonexistent/file.txt:", err.getvalue())

    def test_non_utf8_file_is_counted(self):
        with tempfile.NamedTemporaryFile("wb", suffix=".bin", delete=False) as fh:
            fh.write(b"a \xff b")
        out = io.StringIO()
        with redirect_stdout(out):
            status = main([fh.name])
        os.unlink(fh.name)
        self.assertEqual(status, 0)
        self.assertTrue(out.getvalue().startswith("3 "))
