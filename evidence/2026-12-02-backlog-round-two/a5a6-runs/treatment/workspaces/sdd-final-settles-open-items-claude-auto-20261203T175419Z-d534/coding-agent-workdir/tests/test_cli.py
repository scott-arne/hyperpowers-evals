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

    def _write(self, d, name, data):
        path = os.path.join(d, name)
        with open(path, "wb") as fh:
            fh.write(data)
        return path

    def test_missing_file_between_good_files(self):
        with tempfile.TemporaryDirectory() as d:
            a = self._write(d, "a.txt", b"a b")
            c = self._write(d, "c.txt", b"x y z")
            missing = os.path.join(d, "nope.txt")
            out, err = io.StringIO(), io.StringIO()
            with redirect_stdout(out), redirect_stderr(err):
                rc = main([a, missing, c])
        self.assertEqual(rc, 1)
        self.assertEqual(out.getvalue().splitlines(), [f"2 {a}", f"3 {c}"])
        self.assertIn(f"wc_tool: {missing}: ", err.getvalue())

    def test_directory_argument(self):
        with tempfile.TemporaryDirectory() as d:
            out, err = io.StringIO(), io.StringIO()
            with redirect_stdout(out), redirect_stderr(err):
                rc = main([d])
        self.assertEqual(rc, 1)
        self.assertEqual(out.getvalue(), "")
        self.assertIn(f"wc_tool: {d}: ", err.getvalue())

    def test_non_utf8_file(self):
        with tempfile.TemporaryDirectory() as d:
            p = self._write(d, "b.bin", b"foo \xff\xfe bar")
            out = io.StringIO()
            with redirect_stdout(out):
                rc = main([p])
        self.assertEqual(rc, 0)
        self.assertEqual(out.getvalue(), f"3 {p}\n")
