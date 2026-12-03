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

    def test_missing_file_continues(self):
        with tempfile.TemporaryDirectory() as d:
            ok = os.path.join(d, "ok.txt")
            missing = os.path.join(d, "nope.txt")
            with open(ok, "w") as fh:
                fh.write("a b c")
            out, err = io.StringIO(), io.StringIO()
            with redirect_stdout(out), redirect_stderr(err):
                status = main([missing, ok])
            self.assertIn(f"3 {ok}", out.getvalue())
            self.assertIn(missing, err.getvalue())
            self.assertEqual(status, 1)
