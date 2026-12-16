"""Tests for the campaign launcher, run against a stub quorum and a stub claude."""

import os
import subprocess
import tempfile
import unittest
from pathlib import Path

LAUNCH = Path(__file__).parent / "launch.sh"
GIT = ["git", "-c", "user.name=t", "-c", "user.email=t@example.invalid"]


class LaunchTest(unittest.TestCase):
    """Each test gets a temporary arm root, evals root, stub commands and log directory."""

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        tmp = Path(self._tmp.name)
        self.root = tmp / "root"
        self.root.mkdir()
        self.git("init", "-q")
        (self.root / "f").write_text("x")
        self.git("add", "f")
        self.git("commit", "-q", "-m", "init")
        self.pin = self.git("rev-parse", "HEAD").strip()
        self.evals = tmp / "evals"
        (self.evals / "evidence").mkdir(parents=True)
        self.git("init", "-q", root=self.evals)
        (self.evals / "src.txt").write_text("x")
        (self.evals / "evidence" / "kept.txt").write_text("x")
        self.git("add", "src.txt", "evidence/kept.txt", root=self.evals)
        self.git("commit", "-q", "-m", "init", root=self.evals)
        self.evals_pin = self.git("rev-parse", "HEAD", root=self.evals).strip()
        self.calls = tmp / "calls"
        self.logs = tmp / "logs"
        self.quorum = tmp / "quorum"
        self.set_quorum("")
        bin_dir = tmp / "bin"
        bin_dir.mkdir()
        claude = bin_dir / "claude"
        claude.write_text("#!/bin/sh\necho stub-claude 0.0\n")
        claude.chmod(0o755)
        self.env = {
            **os.environ,
            "PATH": f"{bin_dir}:{os.environ['PATH']}",
            "SUPERPOWERS_ROOT": str(self.root),
            "LAUNCH_EVALS_ROOT": str(self.evals),
            "LAUNCH_QUORUM": str(self.quorum),
            "LAUNCH_LOG_DIR": str(self.logs),
        }

    def git(self, *args: str, root: Path | None = None) -> str:
        """Run git in ``root`` (default the arm root) and return its stdout."""
        cwd = root or self.root
        return subprocess.run([*GIT, "-C", str(cwd), *args], check=True, capture_output=True, text=True).stdout

    def set_quorum(self, extra: str) -> None:
        """Write the stub quorum: log its arguments, run ``extra``, print a run id."""
        self.quorum.write_text(
            f'#!/bin/sh\necho "$*" >> "{self.calls}"\n{extra}\n'
            f'echo "run-id: stub-$(wc -l < "{self.calls}" | tr -d " ")"\n'
        )
        self.quorum.chmod(0o755)

    def launch(self, *args: str, env: dict[str, str] | None = None) -> subprocess.CompletedProcess[str]:
        """Run the launcher with ``args``."""
        return subprocess.run(["bash", str(LAUNCH), *args], check=False, env=env or self.env, capture_output=True, text=True)

    def calls_made(self) -> list[str]:
        """List the stub quorum's calls, one per session."""
        return self.calls.read_text().splitlines() if self.calls.exists() else []

    def test_arms_route(self) -> None:
        res = self.launch("lanes", self.pin, self.evals_pin, "1")
        self.assertEqual(res.returncode, 0, res.stderr)
        self.assertEqual(self.calls_made(), ["run scenarios/sdd-parallel-lanes-relay --coding-agent claude-auto"])
        lines = (self.logs / "lanes-1.log").read_text().splitlines()
        pin_at = lines.index(f"pin: {self.pin}")
        self.assertEqual(lines[pin_at + 1], f"evals-pin: {self.evals_pin}")
        self.assertIn("run-id: stub-1", lines)
        post_at = lines.index(f"post-pin: {self.pin} clean=yes")
        self.assertEqual(lines[post_at + 1], f"post-evals-pin: {self.evals_pin} clean=yes")
        res = self.launch("regression", self.pin[:8], self.evals_pin[:8], "1")
        self.assertEqual(res.returncode, 0, res.stderr)
        self.assertEqual(self.calls_made()[1], "run scenarios/sdd-todo-list-mirrors-plan --coding-agent claude-auto")
        self.assertTrue((self.logs / "regression-1.log").exists())

    def test_first_index(self) -> None:
        self.assertEqual(self.launch("lanes", self.pin, self.evals_pin, "2", "4").returncode, 0)
        self.assertEqual(sorted(p.name for p in self.logs.iterdir()), ["lanes-4.log", "lanes-5.log"])

    def test_refusals(self) -> None:
        env = {k: v for k, v in self.env.items() if k != "SUPERPOWERS_ROOT"}
        self.assertEqual(self.launch("lanes", self.pin, self.evals_pin, "1", env=env).returncode, 2)
        self.assertEqual(self.launch("lanes", "0" * 12, self.evals_pin, "1").returncode, 2)
        self.assertEqual(self.launch("lanes", self.pin, "XYZ", "1").returncode, 2)
        self.assertEqual(self.launch("bogus", self.pin, self.evals_pin, "1").returncode, 2)
        (self.root / "dirty").write_text("x")
        self.assertEqual(self.launch("lanes", self.pin, self.evals_pin, "1").returncode, 2)
        self.assertEqual(self.calls_made(), [])
        (self.root / "dirty").unlink()
        self.logs.mkdir()
        (self.logs / "lanes-1.log").write_text("old")
        self.assertEqual(self.launch("lanes", self.pin, self.evals_pin, "1").returncode, 1)
        self.assertEqual(self.calls_made(), [])

    def test_evals_refusals(self) -> None:
        self.git("commit", "-q", "--allow-empty", "-m", "moved", root=self.evals)
        res = self.launch("lanes", self.pin, self.evals_pin, "1")
        self.assertEqual(res.returncode, 2, res.stderr)
        self.assertIn("evals", res.stderr)
        pin = self.git("rev-parse", "HEAD", root=self.evals).strip()
        (self.evals / "stray").write_text("x")
        self.assertEqual(self.launch("lanes", self.pin, pin, "1").returncode, 2)
        (self.evals / "stray").unlink()
        (self.evals / "evidence" / "kept.txt").write_text("changed")
        self.assertEqual(self.launch("lanes", self.pin, pin, "1").returncode, 2)
        self.assertEqual(self.calls_made(), [])
        self.git("checkout", "-q", "--", "evidence/kept.txt", root=self.evals)
        (self.evals / "evidence" / "new.log").write_text("x")
        res = self.launch("lanes", self.pin, pin, "1")
        self.assertEqual(res.returncode, 0, res.stderr)
        self.assertEqual(len(self.calls_made()), 1)

    def test_evals_drift(self) -> None:
        commit = " ".join(GIT) + f' -C "{self.evals}" commit -q --allow-empty -m moved'
        self.set_quorum(f"if [ ! -s \"{self.calls}.once\" ]; then echo 1 > \"{self.calls}.once\"; {commit}; fi")
        res = self.launch("lanes", self.pin, self.evals_pin, "2")
        self.assertEqual(res.returncode, 3, res.stderr)
        self.assertEqual(len(self.calls_made()), 1)
        self.assertFalse((self.logs / "lanes-2.log").exists())
        self.assertIn("drift during lanes-1", res.stderr)
        moved = self.git("rev-parse", "HEAD", root=self.evals).strip()
        lines = (self.logs / "lanes-1.log").read_text().splitlines()
        self.assertEqual(lines[-1], f"post-evals-pin: {moved} clean=yes")

    def test_evals_drift_dirty(self) -> None:
        self.set_quorum(f'echo x > "{self.evals}/stray"')
        res = self.launch("lanes", self.pin, self.evals_pin, "1")
        self.assertEqual(res.returncode, 3, res.stderr)
        lines = (self.logs / "lanes-1.log").read_text().splitlines()
        self.assertEqual(lines[-1], f"post-evals-pin: {self.evals_pin} clean=no")

    def test_drift(self) -> None:
        commit = " ".join(GIT) + f' -C "{self.root}" commit -q --allow-empty -m moved'
        self.set_quorum(f"if [ ! -s \"{self.calls}.once\" ]; then echo 1 > \"{self.calls}.once\"; {commit}; fi")
        res = self.launch("lanes", self.pin, self.evals_pin, "2")
        self.assertEqual(res.returncode, 3, res.stderr)
        self.assertEqual(len(self.calls_made()), 1)
        self.assertTrue((self.logs / "lanes-1.log").exists())
        self.assertFalse((self.logs / "lanes-2.log").exists())
        self.assertIn("drift during lanes-1", res.stderr)

    def test_final_session_drift_commit(self) -> None:
        commit = " ".join(GIT) + f' -C "{self.root}" commit -q --allow-empty -m moved'
        self.set_quorum(commit)
        res = self.launch("lanes", self.pin, self.evals_pin, "1")
        self.assertEqual(res.returncode, 3, res.stderr)
        self.assertIn("post-pin:", (self.logs / "lanes-1.log").read_text())
        self.assertIn("clean=yes", (self.logs / "lanes-1.log").read_text())

    def test_final_session_drift_dirty(self) -> None:
        self.set_quorum(f'echo x > "{self.root}/dirty"')
        res = self.launch("lanes", self.pin, self.evals_pin, "1")
        self.assertEqual(res.returncode, 3, res.stderr)
        self.assertIn(f"post-pin: {self.pin} clean=no", (self.logs / "lanes-1.log").read_text())


if __name__ == "__main__":
    unittest.main()
