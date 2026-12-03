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

    def _run(self, args):
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            rc = main(args)
        return rc, out.getvalue(), err.getvalue()

    def test_missing_file_continues(self):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write("a b c")
        rc, out, err = self._run(["/nonexistent/x.txt", fh.name])
        self.assertEqual(rc, 1)
        self.assertIn("wc_tool: /nonexistent/x.txt:", err)
        self.assertEqual(out, f"3 {fh.name}\n")

    def test_undecodable_file(self):
        with tempfile.NamedTemporaryFile("wb", suffix=".bin", delete=False) as fh:
            fh.write(b"\xff\xfe")
        rc, out, err = self._run([fh.name])
        self.assertEqual(rc, 1)
        self.assertIn(f"wc_tool: {fh.name}:", err)
        self.assertEqual(out, "")
