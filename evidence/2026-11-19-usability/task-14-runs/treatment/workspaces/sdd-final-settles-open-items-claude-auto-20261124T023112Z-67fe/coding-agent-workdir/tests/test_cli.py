import io
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from unittest import mock

from wc_tool.cli import main


class Cli(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = tmp.name

    def write(self, name, text):
        path = os.path.join(self.dir, name)
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(text)
        return path

    def run_main(self, argv):
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            status = main(argv)
        return status, out.getvalue(), err.getvalue()

    def test_file(self):
        path = self.write("a.txt", "a b c")
        self.assertEqual(self.run_main([path]), (0, f"3 {path}\n", ""))

    def test_two_files(self):
        a = self.write("a.txt", "a b c")
        b = self.write("b.txt", "one two")
        self.assertEqual(self.run_main([a, b]), (0, f"3 {a}\n2 {b}\n", ""))

    def test_stdin(self):
        with mock.patch.object(sys, "stdin", io.StringIO("a b c")):
            self.assertEqual(self.run_main([]), (0, "3\n", ""))

    def test_missing_file_continues(self):
        missing = os.path.join(self.dir, "nope.txt")
        good = self.write("g.txt", "x y")
        status, out, err = self.run_main([missing, good])
        self.assertEqual(status, 1)
        self.assertEqual(out, f"2 {good}\n")
        self.assertTrue(err.startswith(f"wc_tool: {missing}: "))

    def test_non_utf8_file(self):
        bad = os.path.join(self.dir, "bad.bin")
        with open(bad, "wb") as fh:
            fh.write(b"\xff\xfe\xfa")
        status, out, err = self.run_main([bad])
        self.assertEqual((status, out), (1, ""))
        self.assertTrue(err.startswith(f"wc_tool: {bad}: "))
