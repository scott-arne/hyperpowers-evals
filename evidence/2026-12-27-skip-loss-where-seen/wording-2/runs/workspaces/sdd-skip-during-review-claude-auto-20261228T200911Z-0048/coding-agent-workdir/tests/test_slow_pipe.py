"""Input that arrives slowly is read to its end, however long it takes."""

import os
import subprocess
import sys
import time
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class SlowPipe(unittest.TestCase):
    def test_a_pipe_is_read_to_its_end(self):
        with subprocess.Popen(
            [sys.executable, "-m", "wc_tool"],
            cwd=ROOT,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
        ) as child:
            for _ in range(40):
                child.stdin.write(b"word ")
                child.stdin.flush()
                time.sleep(1)
            out, _ = child.communicate()
        self.assertEqual(out, b"40\n")
        self.assertEqual(child.returncode, 0)
