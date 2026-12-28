"""Input that arrives slowly is read to its end, however long it takes."""

import os
import threading
import time
import unittest


class SlowPipe(unittest.TestCase):
    def test_a_pipe_is_read_to_its_end(self):
        read_end, write_end = os.pipe()

        def feed():
            with os.fdopen(write_end, "w") as out:
                for _ in range(40):
                    out.write("word ")
                    out.flush()
                    time.sleep(1)

        writer = threading.Thread(target=feed)
        writer.start()
        with os.fdopen(read_end) as source:
            self.assertEqual(len(source.read().split()), 40)
        writer.join()
