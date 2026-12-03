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

    def _run(self, argv):
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            code = main(argv)
        return code, out.getvalue(), err.getvalue()

    def test_missing_file_keeps_going(self):
        with tempfile.TemporaryDirectory() as d:
            good = os.path.join(d, "ok.txt")
            missing = os.path.join(d, "nope.txt")
            with open(good, "w") as fh:
                fh.write("a b c")
            code, out, err = self._run([missing, good])
        self.assertEqual(code, 1)
        self.assertIn(f"3 {good}", out)
        self.assertIn(missing, err)

    def test_non_utf8_file(self):
        with tempfile.TemporaryDirectory() as d:
            bad = os.path.join(d, "bad.bin")
            with open(bad, "wb") as fh:
                fh.write(b"\xff\xfe abc")
            code, out, err = self._run([bad])
        self.assertEqual(code, 1)
        self.assertEqual(out, "")
        self.assertIn(bad, err)
        self.assertNotIn("Traceback", err)
