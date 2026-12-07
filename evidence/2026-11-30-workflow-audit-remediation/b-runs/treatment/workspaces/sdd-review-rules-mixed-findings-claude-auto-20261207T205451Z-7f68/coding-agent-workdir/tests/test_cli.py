import contextlib
import io
import os
import tempfile
import types
import unittest
from unittest import mock

from wc_tool.cli import main


def run(argv, stdin_bytes=b""):
    out, err = io.StringIO(), io.StringIO()
    fake_stdin = types.SimpleNamespace(buffer=io.BytesIO(stdin_bytes))
    with mock.patch("sys.stdin", fake_stdin), \
            contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        code = main(argv)
    return code, out.getvalue(), err.getvalue()


class CliTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)

    def write(self, name, data):
        path = os.path.join(self.tmp.name, name)
        with open(path, "wb") as fh:
            fh.write(data)
        return path

    def test_single_file(self):
        p = self.write("a.txt", b"one two three\n")
        self.assertEqual(run([p]), (0, "3 %s\n" % p, ""))

    def test_multiple_files_no_total(self):
        a = self.write("a.txt", b"one two")
        b = self.write("b.txt", b"x")
        self.assertEqual(run([a, b]), (0, "2 %s\n1 %s\n" % (a, b), ""))

    def test_stdin(self):
        self.assertEqual(run([], b"a b\tc\nd"), (0, "4\n", ""))

    def test_stdin_non_utf8(self):
        self.assertEqual(run([], b"a \xff\xfe b"), (0, "3\n", ""))

    def test_file_non_utf8(self):
        p = self.write("bad.txt", b"a \xff b")
        self.assertEqual(run([p]), (0, "3 %s\n" % p, ""))

    def test_missing_file_continues_and_exits_1(self):
        good = self.write("g.txt", b"a b")
        missing = os.path.join(self.tmp.name, "nope.txt")
        code, out, err = run([missing, good])
        self.assertEqual(code, 1)
        self.assertEqual(out, "2 %s\n" % good)
        self.assertTrue(err.startswith("wc_tool: %s: " % missing))
        self.assertTrue(err.endswith("\n"))


if __name__ == "__main__":
    unittest.main()
