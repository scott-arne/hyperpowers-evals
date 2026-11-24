import io
import os
import tempfile
import unittest
from contextlib import redirect_stdout
from unittest.mock import patch

from wc_tool.cli import main


class Cli(unittest.TestCase):
    def test_file(self):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write("a b c")
        self.addCleanup(os.unlink, fh.name)
        out = io.StringIO()
        with redirect_stdout(out):
            main([fh.name])
        self.assertEqual(out.getvalue(), f"3 {fh.name}\n")

    def test_stdin(self):
        out = io.StringIO()
        with patch("sys.stdin", io.StringIO("a b\n")), redirect_stdout(out):
            rc = main([])
        self.assertEqual(out.getvalue(), "2\n")
        self.assertEqual(rc, 0)
