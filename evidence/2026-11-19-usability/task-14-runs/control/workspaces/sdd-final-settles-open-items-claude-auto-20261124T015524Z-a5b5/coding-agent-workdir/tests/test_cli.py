import io
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from unittest import mock

from wc_tool.cli import main


class Cli(unittest.TestCase):
    def test_file(self):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write("a b c")
        self.addCleanup(os.unlink, fh.name)
        out = io.StringIO()
        with redirect_stdout(out):
            main([fh.name])
        self.assertTrue(out.getvalue().startswith("3 "))

    def test_stdin(self):
        out = io.StringIO()
        with mock.patch.object(sys, "stdin", io.StringIO("one two three four")):
            with redirect_stdout(out):
                status = main([])
        self.assertEqual(status, 0)
        self.assertEqual(out.getvalue(), "4\n")
