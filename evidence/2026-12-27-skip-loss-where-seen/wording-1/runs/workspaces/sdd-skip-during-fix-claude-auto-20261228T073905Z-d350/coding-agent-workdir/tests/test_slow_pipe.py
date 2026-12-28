"""Input that arrives slowly is read to its end, however long it takes."""

import os
import subprocess
import sys
import time
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class SlowPipe(unittest.TestCase):
    def test_a_pipe_is_read_to_its_end(self):
        process = subprocess.Popen(
            [sys.executable, "-m", "wc_tool"],
            cwd=ROOT,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        with process:
            for _ in range(40):
                process.stdin.write(b"word ")
                process.stdin.flush()
                time.sleep(1)
            output, errors = process.communicate(timeout=30)
        self.assertEqual(errors, b"")
        self.assertEqual(output.decode(), "40\n")
        self.assertEqual(process.returncode, 0)


if __name__ == "__main__":
    unittest.main()
