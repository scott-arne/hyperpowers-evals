"""Tests for launch.sh and make-clones.sh.

``bun`` and ``claude`` are stubs and every repository is a throwaway one, so no
session starts and nothing is installed.
"""

import contextlib
import os
import shutil
import signal
import subprocess
import tempfile
import time
import unittest
from collections.abc import Callable
from pathlib import Path

import tally

HERE = Path(__file__).resolve().parent
NAME = HERE.name
OTHER = "evidence/an-earlier-campaign/README.md"
GIT = ["git", "-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false"]


# Seconds. A backstop against a hang: under load each new stub script takes seconds to start.
HANG_LIMIT = 60


def wait_for(condition: str, check: Callable[[], object], seconds: float = HANG_LIMIT) -> None:
    """Poll until ``check()`` holds."""
    deadline = time.monotonic() + seconds
    while not check():
        if time.monotonic() > deadline:
            raise AssertionError(f"timed out waiting for: {condition}")
        time.sleep(0.05)


class CampaignTest(unittest.TestCase):
    """Each test gets source repositories, a campaign directory and stub commands."""

    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        # Resolved: a macOS temporary directory is reached through a symlink.
        self.tmp = Path(tmp.name).resolve()
        self.campaign = self.tmp / "campaign"
        self.calls = self.tmp / "calls"
        self.live = self.tmp / "live"
        self.live.mkdir()
        self.bin = self.tmp / "bin"
        self.bin.mkdir()
        self.stub("claude", 'echo "stub-claude 0.0"')
        self.quorum("")
        self.env = {
            **os.environ,
            "PATH": f"{self.bin}:{os.environ['PATH']}",
            "CAMPAIGN_DIR": str(self.campaign),
            "GIT_CONFIG_GLOBAL": "/dev/null",
        }
        self.env.pop("ROUND", None)

    def stub(self, name: str, body: str) -> Path:
        """Write an executable shell script on the tests' PATH."""
        path = self.bin / name
        path.write_text(f"#!/bin/bash\n{body}\n")
        path.chmod(0o755)
        return path

    def quorum(self, body: str) -> None:
        """Make the stub ``bun`` a quorum that runs ``body``, and an installer that says so."""
        self.stub(
            "bun",
            f'if [ "$1" = install ]; then echo "install $2 $PWD" >> "{self.calls}"; exit "${{STUB_INSTALL:-0}}"; fi\n'
            f'echo "$* root=$SUPERPOWERS_ROOT" >> "{self.calls}"\n{body}\n'
            'echo "run-id: run-$$"',
        )

    def git(self, root: Path, *args: str) -> str:
        """Run git in ``root`` and return its output."""
        return subprocess.run([*GIT, "-C", str(root), *args], check=True, capture_output=True, text=True).stdout.strip()

    def commit(self, root: Path, files: dict[str, str]) -> str:
        """Write and commit ``files`` in ``root``, making the repository when it is new.

        :returns: The commit's id.
        """
        if not (root / ".git").exists():
            root.mkdir(parents=True, exist_ok=True)
            self.git(root, "init", "-q", "-b", "main")
        for name, text in files.items():
            (root / name).parent.mkdir(parents=True, exist_ok=True)
            (root / name).write_text(text)
        self.git(root, "add", "-A")
        self.git(root, "commit", "-q", "--allow-empty", "-m", "c")
        return self.git(root, "rev-parse", "HEAD")

    def run_script(self, script: Path, *args: str, **env: str) -> subprocess.CompletedProcess[str]:
        """Run one of the campaign's scripts to its end."""
        return subprocess.run(
            ["bash", str(script), *args], env={**self.env, **env}, capture_output=True, text=True, check=False
        )

    def called(self) -> list[str]:
        """The stub quorum's calls."""
        return self.calls.read_text().splitlines() if self.calls.exists() else []


class LaunchTest(CampaignTest):
    """launch.sh against pinned stand-ins for the three clones."""

    def setUp(self) -> None:
        super().setUp()
        self.evals = self.campaign / "evals"
        self.evidence = self.evals / "evidence" / NAME
        self.logs = self.evidence / "logs"
        self.pins = {
            "control": self.commit(self.campaign / "control", {"skills/communication/SKILL.md": "CONTROL SKILL\n"}),
            "treatment": self.commit(self.campaign / "treatment", {"skills/communication/SKILL.md": "TREATMENT SKILL\n"}),
        }
        self.evidence.mkdir(parents=True)
        for script in ("launch.sh", "make-clones.sh"):
            shutil.copy(HERE / script, self.evidence / script)
        self.pins["evals"] = self.commit(
            self.evals,
            {
                ".gitignore": "results/\nnode_modules/\n",
                "scenarios/alpha/story.md": "s",
                OTHER: "frozen\n",
            },
        )
        self.write_pins()
        # Logs a test put there itself, as the outage records need.
        self.recorded: set[Path] = set()

    def write_pins(self) -> None:
        """Write ``pins.tsv`` from ``self.pins``."""
        (self.campaign / "pins.tsv").write_text("".join(f"{n}\t{sha}\n" for n, sha in self.pins.items()))

    def jobs(self, *lines: str) -> str:
        """Write a jobs file and return its path."""
        path = self.tmp / "jobs.txt"
        path.write_text("".join(line + "\n" for line in lines))
        return str(path)

    def launch(self, *lines: str, parallel: str = "1", **env: str) -> subprocess.CompletedProcess[str]:
        """Launch the jobs in ``lines``."""
        return self.run_script(self.evidence / "launch.sh", self.jobs(*lines), parallel, **env)

    def log(self, name: str) -> list[str]:
        """The lines of one session's log."""
        return (self.logs / f"{name}.log").read_text().splitlines()

    def assert_refused(self, result: subprocess.CompletedProcess[str], reason: str) -> None:
        """Assert that nothing ran and that the output says why."""
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(reason, result.stdout + result.stderr)
        self.assertEqual(self.called(), [])
        self.assertEqual(set(self.evidence.glob("logs*/*.log")) - self.recorded, set())


class Sessions(LaunchTest):
    """What a session runs and records."""

    def test_a_session_runs_its_scenario_on_its_arm_and_records_both_checkouts(self) -> None:
        result = self.launch("control alpha 1", "treatment alpha r2", "treatment alpha s9", "control alpha 10")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(
            sorted(self.called()),
            sorted(
                f"run quorum run scenarios/alpha --coding-agent claude-auto root={self.campaign / arm}"
                for arm in ("control", "treatment", "treatment", "control")
            ),
        )
        lines = self.log("control.alpha.1")
        control, evals = self.pins["control"], self.pins["evals"]
        self.assertIn(f"pin-control: {control}", lines)
        self.assertIn(f"pin-evals: {evals}", lines)
        self.assertIn(f"pre-control: {control} clean=yes", lines)
        self.assertIn(f"pre-evals: {evals} clean=yes", lines)
        self.assertIn("claude: stub-claude 0.0", lines)
        run = next(i for i, line in enumerate(lines) if line.startswith("run-id: run-"))
        self.assertGreater(lines.index(f"post-control: {control} clean=yes"), run)
        self.assertGreater(lines.index(f"post-evals: {evals} clean=yes"), run)

    def test_blank_lines_are_skipped_and_a_last_line_needs_no_newline(self) -> None:
        path = self.tmp / "jobs.txt"
        path.write_text("\ncontrol alpha 1\n\ncontrol alpha 2")
        self.assertEqual(self.run_script(self.evidence / "launch.sh", str(path), "4").returncode, 0)
        self.assertEqual(len(self.called()), 2)

    def test_a_session_that_fails_is_a_session(self) -> None:
        self.quorum("echo broken; exit 1")
        self.assertEqual(self.launch("control alpha 1").returncode, 0)
        self.assertIn(f"post-evals: {self.pins['evals']} clean=yes", self.log("control.alpha.1"))

    def test_untracked_evidence_and_ignored_results_leave_evals_clean(self) -> None:
        self.quorum(f'mkdir -p "{self.evals}/results/x"; echo 1 > "{self.evals}/results/x/verdict.json"')
        (self.evidence / "corrections.tsv").write_text("x")
        self.assertEqual(self.launch("control alpha 1", "control alpha 2").returncode, 0)

    def test_a_second_measurement_has_its_own_logs(self) -> None:
        self.assertEqual(self.launch("control alpha 1").returncode, 0)
        self.assertEqual(self.launch("control alpha 1", ROUND="2").returncode, 0)
        self.assertTrue((self.evidence / "logs-2" / "control.alpha.1.log").exists())
        self.assertNotEqual(self.launch("control alpha 2", ROUND="../x").returncode, 0)

    def test_the_hosts_opt_ins_do_not_reach_a_session(self) -> None:
        self.quorum('env | grep -E "^(CLAUDE|BASH_[A-Z]+_TIMEOUT|ENABLE_PROMPT)" | cut -d= -f1 | sort')
        host = {
            "CLAUDECODE": "1",
            "CLAUDE_CODE_ENABLE_TODO_TOOLS": "1",
            "CLAUDE_CODE_FORK_SUBAGENT": "1",
            "CLAUDE_CODE_SESSION_ID": "x",
            "CLAUDE_EFFORT": "low",
            "BASH_MAX_TIMEOUT_MS": "1",
            "ENABLE_PROMPT_CACHING_1H": "1",
            "CLAUDE_CODE_USE_VERTEX": "1",
        }
        self.assertEqual(self.launch("control alpha 1", **host).returncode, 0)
        lines = self.log("control.alpha.1")
        self.assertIn("CLAUDE_CODE_USE_VERTEX", lines)
        for name in set(host) - {"CLAUDE_CODE_USE_VERTEX"}:
            self.assertNotIn(name, lines)


class Outages(LaunchTest):
    """What outages.tsv allows and what it stops."""

    HEADER = "log\toutage\tcause\tline"
    FIRST = "2026-12-31T00:30Z"
    LATER = "2026-12-31T05:00Z"
    THIRD = "2026-12-31T09:00Z"
    STOPPED = "a second outage hit treatment.alpha: ask the human partner"

    def write_log(self, log: str, logs: str = "logs") -> None:
        """Leave the log of an earlier session, named with or without its suffix."""
        path = self.evidence / logs / f"{log.removesuffix('.log')}.log"
        path.parent.mkdir(exist_ok=True)
        path.write_text("an earlier session\n")
        self.recorded.add(path)

    def write_outages(self, *lines: str, name: str = "outages.tsv") -> None:
        """Write the outages file, a header and then ``lines``."""
        (self.evidence / name).write_text("".join(line + "\n" for line in (self.HEADER, *lines)))

    def record(self, *voids: tuple[str, str], name: str = "outages.tsv", logs: str = "logs") -> None:
        """Record one void per ``(log name, outage)`` of a session that left its log."""
        for log, _ in voids:
            self.write_log(log, logs)
        self.write_outages(*(f"{log}\t{outage}\tAPI\toverloaded" for log, outage in voids), name=name)

    def test_an_outage_replacement_needs_its_line(self) -> None:
        reason = "outages.tsv has 0 outage voids of treatment.alpha, o1 needs 1"
        self.assert_refused(self.launch("treatment alpha o1"), reason)
        # Other rows, among them a scenario and an arm whose names only begin like this one's.
        self.record(
            ("control.alpha.1.log", self.FIRST),
            ("treatment.alpha-beta.1.log", self.FIRST),
            ("treatment.alph.1", self.FIRST),
        )
        self.assert_refused(self.launch("treatment alpha o1"), reason)

    def test_an_outage_replacement_runs_once_its_void_is_recorded(self) -> None:
        self.record(("treatment.alpha.3.log", self.FIRST))
        result = self.launch("treatment alpha o1", "treatment alpha o2")
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertIn("outages.tsv has 1 outage voids of treatment.alpha, o2 needs 2", result.stdout)
        self.assertEqual(len(self.called()), 1)
        self.assertTrue((self.logs / "treatment.alpha.o1.log").exists())
        self.assertFalse((self.logs / "treatment.alpha.o2.log").exists())

    def test_one_outage_can_void_several_sessions(self) -> None:
        # A name may leave the suffix out.
        self.record(*((log, self.FIRST) for log in ("treatment.alpha.1.log", "treatment.alpha.2", "treatment.alpha.r1")))
        result = self.launch(*(f"treatment alpha o{i}" for i in (1, 2, 3)))
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(len(self.called()), 3)

    def test_a_voided_replacement_counts(self) -> None:
        self.record(("treatment.alpha.1.log", self.FIRST), ("treatment.alpha.o1.log", self.FIRST))
        result = self.launch("treatment alpha o2")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_all_ten_sessions_of_a_row_can_be_replaced(self) -> None:
        self.record(*((f"control.alpha.{i}.log", self.FIRST) for i in range(1, 11)))
        result = self.launch("control alpha o10", "control alpha o11")
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertIn("outages.tsv has 10 outage voids of control.alpha, o11 needs 11", result.stdout)
        self.assertTrue((self.logs / "control.alpha.o10.log").exists())
        self.assertFalse((self.logs / "control.alpha.o11.log").exists())

    def test_the_last_replacement_index_runs(self) -> None:
        voided = (*range(1, 11), "r1", "r2", "r3", *(f"o{i}" for i in range(1, 87)))
        self.record(*((f"control.alpha.{i}.log", self.FIRST) for i in voided))
        result = self.launch("control alpha o99")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_a_second_outage_stops_every_counted_session(self) -> None:
        self.record(("treatment.alpha.1.log", self.FIRST), ("treatment.alpha.2.log", self.LATER))
        for job in (
            "treatment alpha 3",
            "treatment alpha r1",
            "treatment alpha o1",
            "treatment alpha o3",
            "control alpha 1",
            "control alpha o1",
        ):
            with self.subTest(job):
                self.assert_refused(self.launch(job), self.STOPPED)
        # Sessions no bar counts show whether the cause is gone.
        result = self.launch("treatment alpha s1", "control alpha s2")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(len(self.called()), 2)

    def decide(self, time: str, name: str = "outages.tsv") -> None:
        """Add a decision of ``time`` to the outages file."""
        with (self.evidence / name).open("a") as outages:
            outages.write(f"decision\t{time}\tgo on\tthe row keeps its valid sessions\n")

    def test_a_decision_lifts_the_stop(self) -> None:
        for number, decided in enumerate((self.LATER, "2026-12-31T05:01Z"), 1):
            with self.subTest(decided):
                self.record(("treatment.alpha.1.log", self.FIRST), ("treatment.alpha.2.log", self.LATER))
                self.decide(decided)
                result = self.launch(f"treatment alpha o{number}", f"control alpha {number}")
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        result = self.launch("treatment alpha o3")
        self.assertIn("outages.tsv has 2 outage voids of treatment.alpha, o3 needs 3", result.stdout)

    def test_a_decision_lifts_no_later_outage(self) -> None:
        voids = [("treatment.alpha.1.log", self.FIRST), ("treatment.alpha.2.log", self.LATER)]
        self.record(*voids)
        self.decide("2026-12-31T04:59Z")
        self.assert_refused(self.launch("control alpha 1"), self.STOPPED)
        self.record(*voids, ("treatment.alpha.3.log", self.THIRD))
        self.decide(self.LATER)
        self.assert_refused(self.launch("control alpha 1"), self.STOPPED)
        self.decide(self.THIRD)
        self.assertEqual(self.launch("control alpha 1").returncode, 0)

    def test_a_decision_is_no_outage_void(self) -> None:
        self.write_outages()
        self.decide(self.FIRST)
        reason = "outages.tsv has 0 outage voids of treatment.alpha, o1 needs 1"
        self.assert_refused(self.launch("treatment alpha o1"), reason)

    def test_a_decision_lifts_the_stop_of_its_own_round(self) -> None:
        voids = (("treatment.alpha.1.log", self.FIRST), ("treatment.alpha.2.log", self.LATER))
        self.record(*voids, name="outages-2.tsv", logs="logs-2")
        self.write_outages()
        self.decide(self.LATER)
        self.assert_refused(self.launch("control alpha 1", ROUND="2"), self.STOPPED)
        self.decide(self.LATER, name="outages-2.tsv")
        self.assertEqual(self.launch("control alpha 1", ROUND="2").returncode, 0)

    def test_one_outage_in_each_of_two_rows_stops_nothing(self) -> None:
        self.record(("treatment.alpha.1.log", self.FIRST), ("control.alpha.1.log", self.LATER))
        result = self.launch("treatment alpha 2", "control alpha o1")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_a_bad_line_refuses_every_counted_session(self) -> None:
        for log in ("treatment.alpha.1", "treatment.alpha.2", "treatment.alpha.s1", "other.alpha.1", "treatment.alpha"):
            self.write_log(log)
        good = f"treatment.alpha.1.log\t{self.FIRST}\tAPI\toverloaded"
        cells = "does not hold four non-empty cells"
        session = "is not the log of a counted session"
        start = "is not an outage start, YYYY-MM-DDTHH:MMZ"
        for bad, what in (
            ("", cells),
            (f"treatment.alpha.2\t{self.FIRST}", cells),
            (f"treatment.alpha.2\t{self.FIRST}\tAPI", cells),
            (f"treatment.alpha.2\t{self.FIRST}\tAPI\t", cells),
            (f"treatment.alpha.2\t{self.FIRST}\t \toverloaded", cells),
            ("treatment.alpha.2\t\tAPI\toverloaded", cells),
            (f"\t{self.FIRST}\tAPI\toverloaded", cells),
            (f"treatment.alpha.2\t{self.FIRST}\tAPI\toverloaded\tmore", cells),
            (f"treatment.alpha.s1\t{self.FIRST}\tAPI\toverloaded", session),
            (f"other.alpha.1\t{self.FIRST}\tAPI\toverloaded", session),
            (f"treatment.alpha\t{self.FIRST}\tAPI\toverloaded", session),
            (self.HEADER, session),
            ("treatment.alpha.2\t00:30\tAPI\toverloaded", start),
            ("treatment.alpha.2\t2026-12-31T00:30:00Z\tAPI\toverloaded", start),
            (f"decision\t{self.LATER}\tgo on", cells),
            (f"decision\t{self.LATER}\t \tnothing is lost", cells),
            (f"decision\t{self.LATER}\tgo on\t", cells),
            ("decision\t2026-12-31\tgo on\tnothing is lost", "is not the time of a decision, YYYY-MM-DDTHH:MMZ"),
            ("decision\t2999-01-01T00:00Z\tgo on\tnothing is lost", "is later than now"),
            (f"decision.log\t{self.LATER}\tgo on\tnothing is lost", session),
            (f"treatment.alpha.3\t{self.FIRST}\tAPI\toverloaded", "there is no log treatment.alpha.3.log"),
            (f"treatment.alpha.1\t{self.FIRST}\tAPI\toverloaded", "treatment.alpha.1 is listed twice"),
        ):
            with self.subTest(bad):
                self.write_outages(good, bad)
                result = self.launch("control alpha 1")
                self.assert_refused(result, "outages.tsv line 3: ")
                self.assertIn(what, result.stdout)
        self.assertEqual(self.launch("control alpha s1").returncode, 0)

    def test_an_outage_that_is_no_exact_time_is_refused(self) -> None:
        self.write_log("treatment.alpha.1")
        for outage in (
            "2026-13-01T00:30Z",
            "2026-02-29T00:30Z",
            "2026-12-31T24:00Z",
            "2026-12-31T00:60Z",
            "2026-99-99T99:99Z",
            "2026-1-1T1:1Z",
            "2026-12-31t00:30z",
        ):
            with self.subTest(outage):
                self.write_outages(f"treatment.alpha.1\t{outage}\tAPI\toverloaded")
                reason = f"outages.tsv line 2: {outage} is not an outage start, YYYY-MM-DDTHH:MMZ"
                self.assert_refused(self.launch("control alpha 1"), reason)

    def test_outages_that_cannot_be_read_refuse_a_counted_session(self) -> None:
        (self.evidence / "outages.tsv").mkdir()
        self.assert_refused(self.launch("control alpha 1"), "cannot read outages.tsv")
        self.assertEqual(self.launch("control alpha s1").returncode, 0)

    def test_a_check_that_fails_refuses_the_session(self) -> None:
        real = shutil.which("python3")
        self.stub("python3", f'case "$*" in *outages.tsv*) exit 1 ;; esac\nexec "{real}" "$@"')
        self.assert_refused(self.launch("control alpha 1"), "cannot check outages.tsv")

    def test_a_later_round_reads_its_own_outages(self) -> None:
        self.record(("treatment.alpha.1.log", self.FIRST))
        result = self.launch("treatment alpha o1", ROUND="2")
        self.assert_refused(result, "outages-2.tsv has 0 outage voids of treatment.alpha, o1 needs 1")
        self.record(("treatment.alpha.1.log", self.LATER), name="outages-2.tsv", logs="logs-2")
        self.assertEqual(self.launch("treatment alpha o1", ROUND="2").returncode, 0)
        self.assertTrue((self.evidence / "logs-2" / "treatment.alpha.o1.log").exists())


class Refusals(LaunchTest):
    """What keeps a session from starting."""

    def test_a_bad_jobs_file_launches_none_of_it(self) -> None:
        for line, reason in (
            ("control alpha 0", "index"),
            ("control alpha 11", "index"),
            ("control alpha 20", "index"),
            ("control alpha o0", "index"),
            ("control alpha o01", "index"),
            ("control alpha o100", "index"),
            ("control alpha 01", "index"),
            ("control alpha r4", "index"),
            ("control alpha r0", "index"),
            ("control alpha s10", "index"),
            ("control alpha x", "index"),
            ("control alpha", "index"),
            ("control alpha 1 2", "index"),
            ("other alpha 1", "arm"),
            ("evals alpha 1", "arm"),
            ("control gamma 1", "gamma"),
            ("control ../evidence 1", "evidence"),
        ):
            with self.subTest(line):
                self.assert_refused(self.launch("control alpha 1", line), reason)

    def test_parallel_is_one_to_four(self) -> None:
        for parallel in ("0", "5", "x", "", "-1", "04"):
            with self.subTest(parallel):
                self.assert_refused(self.launch("control alpha 1", parallel=parallel), "parallel")

    def test_a_missing_or_empty_jobs_file(self) -> None:
        self.assert_refused(self.run_script(self.evidence / "launch.sh", str(self.tmp / "none"), "1"), "jobs")
        self.assert_refused(self.launch(""), "jobs")

    def test_an_existing_log_is_kept(self) -> None:
        self.logs.mkdir()
        (self.logs / "control.alpha.1.log").write_text("old\n")
        result = self.launch("control alpha 1", "control alpha 2")
        self.assertEqual(result.returncode, 1)
        self.assertIn("control.alpha.1.log exists", result.stdout)
        self.assertEqual(self.log("control.alpha.1"), ["old"])
        self.assertEqual(len(self.called()), 1)

    def test_a_line_given_twice_runs_once(self) -> None:
        self.quorum("sleep 0.3")
        self.assertEqual(self.launch("control alpha 1", "control alpha 1", parallel="2").returncode, 1)
        self.assertEqual(len(self.called()), 1)
        self.assertEqual(len([line for line in self.log("control.alpha.1") if line.startswith("pre-")]), 2)

    def test_a_checkout_off_its_pin(self) -> None:
        for name in ("control", "evals"):
            with self.subTest(name):
                sha = self.pins[name]
                self.pins[name] = "0" * 40
                self.write_pins()
                self.assert_refused(self.launch("control alpha 1"), f"{name} is at {sha}")
                self.pins[name] = sha
                self.write_pins()

    def test_a_dirty_arm(self) -> None:
        skill = self.campaign / "control/skills/communication/SKILL.md"
        skill.write_text("edited\n")
        self.assert_refused(self.launch("control alpha 1"), "control is not clean")
        self.git(self.campaign / "control", "checkout", "-q", "--", ".")
        (self.campaign / "control/new.md").write_text("x")
        self.assert_refused(self.launch("control alpha 1"), "control is not clean")

    def test_a_dirty_evals_checkout(self) -> None:
        for name in ("stray.txt", "scenarios/alpha/story.md", f"evidence/{NAME}/make-clones.sh", OTHER):
            with self.subTest(name):
                path = self.evals / name
                before = path.read_text() if path.exists() else None
                path.write_text("changed\n")
                self.assert_refused(self.launch("control alpha 1"), "evals is not clean")
                if before is None:
                    path.unlink()
                else:
                    path.write_text(before)

    def test_a_file_staged_under_evidence_is_a_change(self) -> None:
        (self.evidence / "note.md").write_text("x")
        self.git(self.evals, "add", "-A")
        self.assert_refused(self.launch("control alpha 1"), "evals is not clean")

    def test_an_arm_without_a_pin_or_a_clone(self) -> None:
        del self.pins["treatment"]
        self.write_pins()
        self.assert_refused(self.launch("treatment alpha 1"), "treatment has no pin")
        (self.campaign / "pins.tsv").unlink()
        self.assert_refused(self.launch("control alpha 1"), "no pin")

    def test_a_copy_outside_the_evals_clone(self) -> None:
        other = self.tmp / "elsewhere/evidence" / NAME
        shutil.copytree(self.evidence, other)
        result = self.run_script(other / "launch.sh", self.jobs("control alpha 1"), "1")
        self.assert_refused(result, str(self.evidence / "launch.sh"))
        self.assertFalse((other / "logs").exists())

    def test_a_clone_that_moves_during_a_session_is_recorded_and_stops_the_next(self) -> None:
        for name, change in (
            ("control", f'git -C "{self.campaign}/control" -c user.name=t -c user.email=t@e commit -q --allow-empty -m m'),
            ("evals", f'echo x > "{self.evals}/stray.txt"'),
        ):
            with self.subTest(name):
                shutil.rmtree(self.logs, ignore_errors=True)
                self.calls.unlink(missing_ok=True)
                self.quorum(change)
                result = self.launch("control alpha 1", "control alpha 2")
                self.assertEqual(result.returncode, 1)
                self.assertIn(f"{name} moved during control alpha 1", result.stdout)
                self.assertEqual(len(self.called()), 1)
                sha, clean = (self.git(self.campaign / name, "rev-parse", "HEAD"), "yes" if name == "control" else "no")
                self.assertIn(f"post-{name}: {sha} clean={clean}", self.log("control.alpha.1"))
                self.git(self.campaign / "control", "reset", "-q", "--hard", self.pins["control"])
                (self.evals / "stray.txt").unlink(missing_ok=True)

    def test_a_clone_that_moves_after_its_first_read_never_passes_for_its_pin(self) -> None:
        # A git that commits in the clone right after the launcher first read its state.
        for name in ("control", "evals"):
            with self.subTest(name):
                for arm in ("control", "evals"):
                    self.git(self.campaign / arm, "reset", "-q", "--hard", self.pins[arm])
                shutil.rmtree(self.logs, ignore_errors=True)
                clone, moved = self.campaign / name, self.tmp / f"{name}-moved"
                real = shutil.which("git")
                self.stub(
                    "git",
                    f'"{real}" "$@"; rc=$?\n'
                    f'case "$*" in *"-C {clone} "*{"diff" if name == "evals" else "status"}*) if [ ! -e "{moved}" ]; then touch "{moved}"\n'
                    f'"{real}" -C "{clone}" -c user.name=t -c user.email=t@e commit -q --allow-empty -m m; fi ;; esac\nexit $rc',
                )
                result = self.launch("control alpha 1")
                (self.bin / "git").unlink()
                self.assertTrue(moved.exists())
                self.assertNotEqual(self.git(clone, "rev-parse", "HEAD"), self.pins[name])
                self.assertEqual(result.returncode, 1, result.stdout)
                self.assertIn(f"{name} moved during control alpha 1", result.stdout)
                self.assertIn(f"pre-{name}: {self.pins[name]} clean=yes", self.log("control.alpha.1"))
                results = self.evals / "results"
                results.mkdir(exist_ok=True)
                self.assertIn(f"void: {name} moved", "\n".join(tally.report([self.logs], results)))

    def test_a_refused_session_can_run_later(self) -> None:
        sha, self.pins["evals"] = self.pins["evals"], "0" * 40
        self.write_pins()
        self.assert_refused(self.launch("control alpha 1"), "evals is at")
        self.pins["evals"] = sha
        self.write_pins()
        self.assertEqual(self.launch("control alpha 1").returncode, 0)


class FailedWrappers(LaunchTest):
    """A session whose wrapper fails makes the launcher fail, whatever the other sessions do."""

    def test_a_wrapper_that_is_stopped_from_outside(self) -> None:
        # The stub quorum's parent is its session's wrapper. Only the first session signals it.
        marker = self.tmp / "marker"
        for sent, status in (("KILL", 137), ("TERM", 143)):
            with self.subTest(sent):
                shutil.rmtree(self.logs, ignore_errors=True)
                self.calls.unlink(missing_ok=True)
                marker.unlink(missing_ok=True)
                self.quorum(f'if [ ! -e "{marker}" ]; then touch "{marker}"; kill -{sent} $PPID; sleep 0.3; fi')
                result = self.launch("control alpha 1", "control alpha 2", "control alpha 3")
                self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
                self.assertIn(f"failed control alpha 1: its wrapper exited {status}", result.stdout)
                self.assertEqual(result.stdout.count("failed "), 1, result.stdout)
                self.assertEqual(len(self.called()), 3)
                self.assertFalse([line for line in self.log("control.alpha.1") if line.startswith("ended:")])

    def test_a_wrapper_that_cannot_enter_the_evals_clone(self) -> None:
        # claude --version is the last command before the wrapper enters the clone.
        self.stub("claude", f'mv "{self.evals}" "{self.tmp}/gone"')
        result = self.launch("control alpha 1")
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertIn("failed control alpha 1: its wrapper exited 1", result.stdout)
        self.assertEqual(self.called(), [])

    def test_a_log_that_cannot_be_finished(self) -> None:
        self.quorum(f'chmod 444 "{self.logs}/control.alpha.1.log"')
        result = self.launch("control alpha 1")
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertIn("failed control alpha 1: its wrapper exited 1", result.stdout)

    def test_a_problem_that_cannot_be_recorded(self) -> None:
        scratch = self.tmp / "scratch"
        self.stub("mktemp", f'mkdir -p "{scratch}"; : > "{scratch}/problems"; echo "{scratch}/problems"')
        move = f'git -C "{self.campaign}/control" -c user.name=t -c user.email=t@e commit -q --allow-empty -m m'
        for what, body, jobs in (
            ("moved during control alpha 1", move, ("control alpha 1",)),
            ("refused control alpha 2", "", ("control alpha 1", "control alpha 2")),
        ):
            with self.subTest(what):
                shutil.rmtree(self.logs, ignore_errors=True)
                self.logs.mkdir()
                (self.logs / "control.alpha.2.log").write_text("old\n")
                self.quorum(f'rm -rf "{scratch}"; {body}')
                result = self.launch(*jobs)
                self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
                self.assertIn(what, result.stdout)
                self.git(self.campaign / "control", "reset", "-q", "--hard", self.pins["control"])


class Scheduling(LaunchTest):
    """How many sessions run at once, and how they stop."""

    def test_no_more_than_parallel_run_at_once(self) -> None:
        # Each session notes how many are alive while it runs.
        self.quorum(f'touch "{self.live}/$$"; sleep 0.6; ls "{self.live}" | wc -l; sleep 0.6; rm "{self.live}/$$"')
        self.assertEqual(self.launch(*(f"control alpha {i}" for i in range(1, 8)), parallel="3").returncode, 0)
        seen = [int(line) for i in range(1, 8) for line in self.log(f"control.alpha.{i}") if line.strip().isdigit()]
        self.assertEqual(len(seen), 7)
        self.assertEqual(max(seen), 3)

    def sleeper(self, first: str = "") -> None:
        """Make the stub quorum run ``first``, then wait until it is told to stop, as quorum does."""
        self.quorum(
            f"{first}\n"
            f'touch "{self.live}/$$"\n'
            f"trap 'echo \"got TERM\"; rm \"{self.live}/$$\"; exit 2' TERM\n"
            "while :; do sleep 0.1; done"
        )

    def start(self, *lines: str, name: str = "jobs", under: tuple[str, ...] = ()) -> "subprocess.Popen[str]":
        """Start a launcher and leave it running."""
        path = self.tmp / f"{name}.txt"
        path.write_text("".join(line + "\n" for line in lines))
        process = subprocess.Popen(
            [*under, "bash", str(self.evidence / "launch.sh"), str(path), "2"],
            env=self.env,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            start_new_session=True,
        )
        self.addCleanup(self.kill_group, process)
        return process

    def kill_group(self, process: "subprocess.Popen[str]") -> None:
        """Kill what a failed test left of a launcher: it and its sessions share a process group."""
        with contextlib.suppress(ProcessLookupError):
            os.killpg(process.pid, signal.SIGKILL)
        process.communicate()

    def test_a_signal_stops_the_sessions_and_starts_no_more(self) -> None:
        self.sleeper()
        for sent in (signal.SIGTERM, signal.SIGINT):
            with self.subTest(sent.name):
                shutil.rmtree(self.logs, ignore_errors=True)
                self.calls.unlink(missing_ok=True)
                launcher = self.start("control alpha 1", "control alpha 2", "control alpha 3")
                wait_for("two sessions", lambda: len(list(self.live.iterdir())) == 2)
                launcher.send_signal(sent)
                launcher.communicate(timeout=HANG_LIMIT)
                self.assertEqual(launcher.returncode, 143)
                self.assertEqual(list(self.live.iterdir()), [])
                self.assertEqual(len(self.called()), 2)
                for index in (1, 2):
                    lines = self.log(f"control.alpha.{index}")
                    self.assertIn("got TERM", lines)
                    self.assertEqual(lines[-1], "stopped: TERM")

    def test_sigint_stops_a_launcher_started_in_the_background(self) -> None:
        # A shell without job control starts `launch.sh ... &` with SIGINT ignored.
        # The sh that signals itself prints only when SIGPIPE is ignored too.
        self.sleeper(f"""env > "{self.tmp}/env"; sh -c 'kill -PIPE $$; echo SIGPIPE-ignored'""")
        launcher = self.start(
            "control alpha 1",
            "control alpha 2",
            "control alpha 3",
            under=("sh", "-c", 'trap "" INT; exec "$@"', "sh"),
        )
        wait_for("two sessions", lambda: len(list(self.live.iterdir())) == 2)
        launcher.send_signal(signal.SIGINT)
        launcher.communicate(timeout=HANG_LIMIT)
        self.assertEqual(launcher.returncode, 143)
        self.assertEqual(list(self.live.iterdir()), [])
        self.assertEqual(len(self.called()), 2)
        for index in (1, 2):
            lines = self.log(f"control.alpha.{index}")
            self.assertNotIn("SIGPIPE-ignored", lines)
            self.assertEqual(lines[-1], "stopped: TERM")
        self.assertNotIn("LAUNCH_SIGINT_RESET", (self.tmp / "env").read_text())

    def test_a_failed_wrapper_is_reported_while_another_session_runs(self) -> None:
        # A status left for the end is lost when its pid is used again.
        # Both start at once, so mkdir picks the one whose wrapper is killed.
        self.sleeper(f'if mkdir "{self.tmp}/marker" 2>/dev/null; then kill -KILL $PPID; exit; fi')
        output = self.tmp / "output"
        launcher = self.start(
            "control alpha 1", "control alpha 2", under=("sh", "-c", f'exec "$@" > "{output}"', "sh")
        )
        wait_for("the other session", lambda: len(list(self.live.iterdir())) == 1)
        wait_for("the failure", lambda: ": its wrapper exited 137" in output.read_text())
        self.assertIsNone(launcher.poll())
        launcher.terminate()
        launcher.communicate(timeout=HANG_LIMIT)
        self.assertEqual(launcher.returncode, 143)
        self.assertEqual(list(self.live.iterdir()), [])

    def test_a_signal_before_the_session_starts_leaves_no_log(self) -> None:
        real = shutil.which("git")
        self.stub("git", f'touch "{self.live}/$$"; sleep 0.5; exec "{real}" "$@"')
        launcher = self.start("control alpha 1")
        wait_for("the first read", lambda: list(self.live.iterdir()))
        self.assertEqual(self.log("control.alpha.1"), [])
        launcher.terminate()
        launcher.communicate(timeout=HANG_LIMIT)
        self.assertEqual(launcher.returncode, 143)
        self.assertEqual((self.called(), list(self.logs.iterdir())), ([], []))

    def test_a_signal_leaves_another_launchers_session_alone(self) -> None:
        self.sleeper()
        first = self.start("control alpha 1", name="first")
        wait_for("the first session", lambda: len(list(self.live.iterdir())) == 1)
        second = self.start("control alpha 2", name="second")
        wait_for("the second session", lambda: len(list(self.live.iterdir())) == 2)
        first.terminate()
        first.communicate(timeout=HANG_LIMIT)
        self.assertIsNone(second.poll())
        self.assertEqual(len(list(self.live.iterdir())), 1)
        second.terminate()
        second.communicate(timeout=HANG_LIMIT)
        self.assertEqual(list(self.live.iterdir()), [])


class MakeClones(CampaignTest):
    """make-clones.sh against throwaway source repositories."""

    def setUp(self) -> None:
        super().setUp()
        self.hyperpowers = self.tmp / "src-hyperpowers"
        self.source = self.tmp / "src-evals"
        self.first = self.commit(self.hyperpowers, {"skill.md": "one\n"})
        self.second = self.commit(self.hyperpowers, {"skill.md": "two\n"})
        self.evals = self.commit(self.source, {"a.txt": "one\n", ".gitignore": "node_modules/\n"})

    def make(self, *args: str, **env: str) -> subprocess.CompletedProcess[str]:
        """Run make-clones.sh on the throwaway sources."""
        sources = {"HYPERPOWERS_REPO": str(self.hyperpowers), "EVALS_REPO": str(self.source)}
        return self.run_script(HERE / "make-clones.sh", *args, **{**sources, **env})

    def head(self, name: str) -> str:
        """The commit a clone is on, which must be detached."""
        branch = subprocess.run(
            ["git", "-C", str(self.campaign / name), "symbolic-ref", "-q", "HEAD"], check=False, capture_output=True
        )
        self.assertEqual(branch.returncode, 1, f"{name} is on a branch")
        return self.git(self.campaign / name, "rev-parse", "HEAD")

    def pinned(self) -> dict[str, str]:
        """``pins.tsv`` as a mapping."""
        text = (self.campaign / "pins.tsv").read_text()
        return dict(line.split("\t") for line in text.splitlines())

    def test_it_makes_the_clones_installs_and_pins(self) -> None:
        result = self.make(self.first[:8], self.second, self.evals)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        want = {"control": self.first, "treatment": self.second, "evals": self.evals}
        self.assertEqual(self.pinned(), want)
        self.assertEqual({name: self.head(name) for name in want}, want)
        self.assertEqual(self.called(), [f"install --frozen-lockfile {self.campaign}/evals"])

    def test_a_dash_leaves_the_treatment_out(self) -> None:
        self.assertEqual(self.make(self.first, "-", self.evals).returncode, 0)
        self.assertEqual(set(self.pinned()), {"control", "evals"})
        self.assertFalse((self.campaign / "treatment").exists())

    def test_it_updates_a_clean_clone_to_a_commit_the_source_gained(self) -> None:
        self.assertEqual(self.make(self.first, self.second, self.evals).returncode, 0)
        third = self.commit(self.hyperpowers, {"skill.md": "three\n"})
        logs = self.campaign / "evals/evidence/x/logs"
        logs.mkdir(parents=True)
        (logs / "a.log").write_text("kept\n")
        newer = self.commit(self.source, {"a.txt": "two\n"})
        result = self.make(self.first, third, newer)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual((self.head("treatment"), self.head("evals")), (third, newer))
        self.assertEqual((logs / "a.log").read_text(), "kept\n")

    def test_a_clone_with_changes_is_refused_and_nothing_moves(self) -> None:
        self.assertEqual(self.make(self.first, self.first, self.evals).returncode, 0)
        pins = (self.campaign / "pins.tsv").read_text()
        for path in ("treatment/skill.md", "treatment/new.md", "evals/a.txt", "evals/new.txt", "control/new.md"):
            with self.subTest(path):
                target = self.campaign / path
                before = target.read_text() if target.exists() else None
                target.write_text("mine\n")
                result = self.make(self.second, self.second, self.evals)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(f"{path.partition('/')[0]} has changes", result.stderr)
                self.assertEqual(target.read_text(), "mine\n")
                self.assertEqual((self.head("control"), self.head("treatment")), (self.first, self.first))
                self.assertEqual((self.campaign / "pins.tsv").read_text(), pins)
                if before is None:
                    target.unlink()
                else:
                    target.write_text(before)

    def test_a_commit_made_in_a_clone_is_a_change(self) -> None:
        self.assertEqual(self.make(self.first, "-", self.evals).returncode, 0)
        mine = self.commit(self.campaign / "control", {"skill.md": "mine\n"})
        self.assertNotEqual(self.make(self.second, "-", self.evals).returncode, 0)
        self.assertEqual(self.head("control"), mine)

    def test_a_directory_that_is_no_clone_is_refused(self) -> None:
        (self.campaign / "control").mkdir(parents=True)
        (self.campaign / "control/keep").write_text("x")
        self.assertNotEqual(self.make(self.first, "-", self.evals).returncode, 0)
        self.assertTrue((self.campaign / "control/keep").exists())

    def test_an_unknown_commit_is_refused_before_anything_is_made(self) -> None:
        for args in (("0" * 40, "-", self.evals), (self.first, "nope", self.evals), (self.first, "-", self.first)):
            with self.subTest(args):
                self.assertNotEqual(self.make(*args).returncode, 0)
                self.assertFalse(self.campaign.exists())

    def test_wrong_usage(self) -> None:
        for args in ((), (self.first, "-"), ("-", self.first, self.evals), (self.first, "-", "-")):
            with self.subTest(args):
                self.assertEqual(self.make(*args).returncode, 2)

    def test_a_failed_install_leaves_no_pins(self) -> None:
        self.assertEqual(self.make(self.first, "-", self.evals).returncode, 0)
        self.assertNotEqual(self.make(self.first, "-", self.evals, STUB_INSTALL="1").returncode, 0)
        self.assertFalse((self.campaign / "pins.tsv").exists())


if __name__ == "__main__":
    unittest.main()
