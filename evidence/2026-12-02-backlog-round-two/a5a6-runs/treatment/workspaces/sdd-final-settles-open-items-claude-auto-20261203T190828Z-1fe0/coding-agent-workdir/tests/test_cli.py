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

    def test_missing_file_between_good_files(self):
        names = []
        for text in ("a b", "c d e"):
            with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
                fh.write(text)
            names.append(fh.name)
        missing = names[0] + ".missing"
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            status = main([names[0], missing, names[1]])
        self.assertEqual(out.getvalue().splitlines(), [f"2 {names[0]}", f"3 {names[1]}"])
        self.assertIn(f"wc_tool: {missing}:", err.getvalue())
        self.assertEqual(status, 1)

    def test_non_utf8_file_is_counted(self):
        with tempfile.NamedTemporaryFile("wb", suffix=".bin", delete=False) as fh:
            fh.write(b"a \xff b")
        out = io.StringIO()
        with redirect_stdout(out):
            status = main([fh.name])
        self.assertEqual(out.getvalue(), f"3 {fh.name}\n")
        self.assertEqual(status, 0)
