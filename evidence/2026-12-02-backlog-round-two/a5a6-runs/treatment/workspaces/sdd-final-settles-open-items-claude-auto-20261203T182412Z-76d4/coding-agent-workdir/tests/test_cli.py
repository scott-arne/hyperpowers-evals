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

    def test_missing_file_between_good_files(self):
        with tempfile.TemporaryDirectory() as d:
            good1 = os.path.join(d, "a.txt")
            good2 = os.path.join(d, "b.txt")
            missing = os.path.join(d, "nope.txt")
            with open(good1, "w") as fh:
                fh.write("a b c")
            with open(good2, "w") as fh:
                fh.write("x y")
            out, err = io.StringIO(), io.StringIO()
            with redirect_stdout(out), redirect_stderr(err):
                rc = main([good1, missing, good2])
        self.assertEqual(rc, 1)
        self.assertEqual(out.getvalue().splitlines(), [f"3 {good1}", f"2 {good2}"])
        self.assertTrue(err.getvalue().startswith(f"{missing}: "))
