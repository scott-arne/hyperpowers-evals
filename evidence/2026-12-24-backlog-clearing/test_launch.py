"""Tests for launch.sh, run-comm.sh and make-clones.sh.

``bun``, ``claude`` and the browser are stubs and every repository is a
throwaway one, so no session starts and nothing is installed. Only ``bun -e``,
by which run-comm.sh asks this checkout's src/ for the model, is the real one.
"""

import contextlib
import json
import os
import re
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
EVALS = HERE.parents[1]
NAME = HERE.name
S1 = "evidence/2026-10-03-communication-skill/scenarios/s1-report.md"
GIT = ["git", "-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false"]
SEED_VERSION = "1.66.0"
# Everything resolveClaudeAutoModel (src/agents/index.ts) reads.
PROVIDER_ENV = ("ANTHROPIC_MODEL", "ANTHROPIC_API_KEY", "CLAUDE_CODE_USE_VERTEX", "CLAUDE_CODE_USE_BEDROCK")


def wait_for(condition: str, check: Callable[[], object], seconds: float = 20) -> None:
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
        for name in ("UI_EVAL_SEED", "CHROME_BIN", "ROUND", *PROVIDER_ENV):
            self.env.pop(name, None)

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
            f'if [ "$1" = -e ]; then exec "{shutil.which("bun")}" "$@"; fi\n'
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
        for script in ("launch.sh", "run-comm.sh"):
            shutil.copy(HERE / script, self.evidence / script)
        self.pins["evals"] = self.commit(
            self.evals,
            {
                ".gitignore": "results/\nnode_modules/\n",
                "scenarios/alpha/story.md": "s",
                "scenarios/ui-beta/story.md": "s",
                S1: "Write the report to OUTPUT_PATH.\n",
            },
        )
        self.write_pins()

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
        self.assertEqual(list(self.logs.glob("*.log")) if self.logs.exists() else [], [])


class Sessions(LaunchTest):
    """What a session runs and records."""

    def test_a_session_runs_its_scenario_on_its_arm_and_records_both_checkouts(self) -> None:
        result = self.launch("control alpha 1", "treatment alpha r2", "treatment alpha s9", "control alpha 20")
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


class Refusals(LaunchTest):
    """What keeps a session from starting."""

    def test_a_bad_jobs_file_launches_none_of_it(self) -> None:
        for line, reason in (
            ("control alpha 0", "index"),
            ("control alpha 21", "index"),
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
        for name in ("stray.txt", "scenarios/alpha/story.md", f"evidence/{NAME}/run-comm.sh", S1):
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
                self.assertIn(f"void: {name} moved", "\n".join(tally.report(self.logs, self.evals / "results")))

    def test_a_refused_session_can_run_later(self) -> None:
        sha, self.pins["evals"] = self.pins["evals"], "0" * 40
        self.write_pins()
        self.assert_refused(self.launch("control alpha 1"), "evals is at")
        self.pins["evals"] = sha
        self.write_pins()
        self.assertEqual(self.launch("control alpha 1").returncode, 0)


class Browser(LaunchTest):
    """What a ui-* session needs."""

    def seed(self, version: str = SEED_VERSION) -> str:
        """Make a seed directory holding ``version`` of playwright-core."""
        package = self.tmp / "seed/node_modules/playwright-core"
        package.mkdir(parents=True, exist_ok=True)
        (package / "package.json").write_text(json.dumps({"name": "playwright-core", "version": version}))
        return str(self.tmp / "seed")

    def test_a_ui_session_gets_the_seed(self) -> None:
        self.quorum('echo "seed=$UI_EVAL_SEED"')
        chrome = str(self.stub("chrome", 'echo "Google Chrome 1.2"'))
        result = self.launch("treatment ui-beta 1", UI_EVAL_SEED=self.seed(), CHROME_BIN=chrome)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn(f"seed={self.tmp / 'seed'}", self.log("treatment.ui-beta.1"))
        self.assertIn("chrome: Google Chrome 1.2", self.log("treatment.ui-beta.1"))

    def test_a_ui_session_without_the_seed_or_its_version(self) -> None:
        chrome = str(self.stub("chrome", 'echo "Google Chrome 1.2"'))
        self.assert_refused(self.launch("treatment ui-beta 1", CHROME_BIN=chrome), "UI_EVAL_SEED")
        (self.tmp / "empty").mkdir()
        for seed in (str(self.tmp / "empty"), self.seed("1.65.0")):
            with self.subTest(seed):
                self.assert_refused(
                    self.launch("treatment ui-beta 1", CHROME_BIN=chrome, UI_EVAL_SEED=seed), SEED_VERSION
                )

    def test_a_ui_session_without_a_chrome_that_answers(self) -> None:
        for chrome in (str(self.stub("chrome", "exit 1")), str(self.stub("silent", "")), str(self.tmp / "none")):
            with self.subTest(chrome):
                self.assert_refused(
                    self.launch("treatment ui-beta 1", CHROME_BIN=chrome, UI_EVAL_SEED=self.seed()), "Chrome"
                )

    def test_another_session_needs_neither(self) -> None:
        self.assertEqual(self.launch("treatment alpha 1", CHROME_BIN=str(self.tmp / "none")).returncode, 0)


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
                launcher.communicate(timeout=20)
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
        launcher.communicate(timeout=20)
        self.assertEqual(launcher.returncode, 143)
        self.assertEqual(list(self.live.iterdir()), [])
        self.assertEqual(len(self.called()), 2)
        for index in (1, 2):
            lines = self.log(f"control.alpha.{index}")
            self.assertNotIn("SIGPIPE-ignored", lines)
            self.assertEqual(lines[-1], "stopped: TERM")
        self.assertNotIn("LAUNCH_SIGINT_RESET", (self.tmp / "env").read_text())

    def test_a_signal_before_the_session_starts_leaves_no_log(self) -> None:
        real = shutil.which("git")
        self.stub("git", f'touch "{self.live}/$$"; sleep 0.5; exec "{real}" "$@"')
        launcher = self.start("control alpha 1")
        wait_for("the first read", lambda: list(self.live.iterdir()))
        self.assertEqual(self.log("control.alpha.1"), [])
        launcher.terminate()
        launcher.communicate(timeout=20)
        self.assertEqual(launcher.returncode, 143)
        self.assertEqual((self.called(), list(self.logs.iterdir())), ([], []))

    def test_a_signal_leaves_another_launchers_session_alone(self) -> None:
        self.sleeper()
        first = self.start("control alpha 1", name="first")
        wait_for("the first session", lambda: len(list(self.live.iterdir())) == 1)
        second = self.start("control alpha 2", name="second")
        wait_for("the second session", lambda: len(list(self.live.iterdir())) == 2)
        first.terminate()
        first.communicate(timeout=20)
        self.assertIsNone(second.poll())
        self.assertEqual(len(list(self.live.iterdir())), 1)
        second.terminate()
        second.communicate(timeout=20)
        self.assertEqual(list(self.live.iterdir()), [])


class Comm(LaunchTest):
    """The s1-report sessions."""

    WRITES = (
        'printf "%s\\n" "$@" > "$CLAUDE_CONFIG_DIR/args"; env > "$CLAUDE_CONFIG_DIR/env"\n'
        'out=$(printf "%s" "$2" | sed -n "s/^Write the report to \\(.*\\)\\.$/\\1/p"); echo "the report" > "$out"'
    )

    def setUp(self) -> None:
        super().setUp()
        # Tracked, so that the clone stays clean; bun resolves imports from the link's target.
        (self.evals / "src").symlink_to(EVALS / "src")
        self.pins["evals"] = self.commit(self.evals, {})
        self.write_pins()
        self.env["CLAUDE_CODE_USE_VERTEX"] = "1"

    def config(self) -> Path:
        """The one session's config directory."""
        found = list((self.campaign / "comm-runs").glob("*/config"))
        self.assertEqual(len(found), 1)
        return found[0]

    def claude(self, body: str) -> None:
        """Make the stub ``claude`` answer ``--version`` and otherwise run ``body``."""
        self.stub("claude", f'[ "$1" != --version ] || {{ echo "stub-claude 0.0"; exit 0; }}\n{body}')

    def test_a_session_reads_the_arms_skill_and_publishes_the_message(self) -> None:
        self.claude(self.WRITES)
        result = self.launch("treatment s1-report 1", CLAUDE_CODE_ENABLE_TODO_TOOLS="1", CLAUDE_EFFORT="low")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual((self.evidence / "comm/treatment.s1-report.1.md").read_text(), "the report\n")
        self.assertEqual(self.called(), [])
        lines = self.log("treatment.s1-report.1")
        self.assertIn("message: comm/treatment.s1-report.1.md", lines)
        self.assertIn(f"post-treatment: {self.pins['treatment']} clean=yes", lines)
        args = (self.config() / "args").read_text()
        self.assertIn("TREATMENT SKILL", args)
        self.assertNotIn("OUTPUT_PATH", args)
        for flag in ("-p", "stream-json", "--dangerously-skip-permissions", "claude-opus-5-5"):
            self.assertIn(flag, args.splitlines())
        names = [line.partition("=")[0] for line in (self.config() / "env").read_text().splitlines()]
        self.assertNotIn("CLAUDE_CODE_ENABLE_TODO_TOOLS", names)
        self.assertNotIn("CLAUDE_EFFORT", names)

    def test_a_session_runs_on_the_model_of_claude_auto_and_logs_it(self) -> None:
        self.claude(self.WRITES)
        for index, (env, model) in enumerate(
            (
                ({"CLAUDE_CODE_USE_VERTEX": "1"}, "claude-opus-5-5"),
                ({"CLAUDE_CODE_USE_BEDROCK": "1"}, "us.anthropic.claude-opus-4-8"),
                ({"ANTHROPIC_API_KEY": "k"}, "opus"),
                ({"CLAUDE_CODE_USE_VERTEX": "1", "ANTHROPIC_MODEL": "claude-host-model"}, "claude-host-model"),
            ),
            start=1,
        ):
            with self.subTest(env):
                shutil.rmtree(self.campaign / "comm-runs", ignore_errors=True)
                del self.env["CLAUDE_CODE_USE_VERTEX"]
                self.launch(f"treatment s1-report {index}", **env)
                self.env["CLAUDE_CODE_USE_VERTEX"] = "1"
                self.assertIn(f"model: {model}", self.log(f"treatment.s1-report.{index}"))
                args = (self.config() / "args").read_text().splitlines()
                self.assertEqual(args[args.index("--model") + 1], model)

    def test_a_session_whose_model_cannot_be_resolved_is_a_void_that_says_why(self) -> None:
        self.claude(self.WRITES)
        for index, (switches, why) in enumerate(
            (((), "claude-auto: no Claude provider detected"), (("VERTEX", "BEDROCK"), "Both CLAUDE_CODE_USE_VERTEX and")),
            start=1,
        ):
            with self.subTest(switches):
                shutil.rmtree(self.campaign / "comm-runs", ignore_errors=True)
                del self.env["CLAUDE_CODE_USE_VERTEX"]
                self.launch(f"treatment s1-report {index}", **{f"CLAUDE_CODE_USE_{name}": "1" for name in switches})
                self.env["CLAUDE_CODE_USE_VERTEX"] = "1"
                self.assertFalse((self.config() / "args").exists())
                lines = "\n".join(tally.report(self.logs, self.evals / "results"))
                self.assertRegex(lines, rf"s1-report {index} .* void: no message: no model: {re.escape(why)}")

    def test_a_session_reads_no_instruction_file_of_the_host(self) -> None:
        self.claude(self.WRITES)
        self.assertEqual(self.launch("control s1-report 1").returncode, 0)
        excluded = json.loads((self.config() / "settings.json").read_text())["claudeMdExcludes"]
        home = self.campaign.parent
        for name in ("CLAUDE.md", "AGENTS.md", ".claude/CLAUDE.md", ".claude/rules/**"):
            self.assertIn(str(home / name), excluded)
        self.assertIn("/CLAUDE.md", excluded)

    def test_a_session_that_fails_or_writes_nothing_publishes_nothing(self) -> None:
        # tally.py tells a failed instrument from an agent that wrote nothing by these words.
        cases = (
            (self.WRITES + "\nexit 3", "claude exited 3"),
            ("true", "the session wrote none"),
            (self.WRITES.replace('echo "the report" >', ": >"), "the session wrote none"),
        )
        for index, (body, why) in enumerate(cases, start=1):
            with self.subTest(body):
                self.claude(body)
                self.launch(f"treatment s1-report {index}")
                lines = self.log(f"treatment.s1-report.{index}")
                self.assertFalse([line for line in lines if line.startswith("message: ")])
                self.assertIn(f"no message: {why}", lines)
                self.assertFalse((self.evidence / "comm" / f"treatment.s1-report.{index}.md").exists())

    def test_a_published_message_is_never_replaced(self) -> None:
        self.claude(self.WRITES)
        comm = self.evidence / "comm"
        comm.mkdir()
        (comm / "treatment.s1-report.1.md").write_text("old\n")
        self.launch("treatment s1-report 1")
        self.assertEqual((comm / "treatment.s1-report.1.md").read_text(), "old\n")
        self.assertFalse([line for line in self.log("treatment.s1-report.1") if line.startswith("message: ")])

    def test_a_second_measurement_has_its_own_messages(self) -> None:
        self.claude(self.WRITES)
        self.assertEqual(self.launch("treatment s1-report 1", ROUND="2").returncode, 0)
        self.assertTrue((self.evidence / "comm-2/treatment.s1-report.1.md").exists())
        self.assertIn("message: comm-2/treatment.s1-report.1.md", (self.evidence / "logs-2/treatment.s1-report.1.log").read_text())

    def test_a_signal_stops_the_session(self) -> None:
        self.claude(
            f'touch "{self.live}/$$"\ntrap \'rm "{self.live}/$$"; exit 1\' TERM\nwhile :; do sleep 0.1; done'
        )
        launcher = subprocess.Popen(
            ["bash", str(self.evidence / "launch.sh"), self.jobs("treatment s1-report 1"), "1"],
            env=self.env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        self.addCleanup(launcher.kill)
        wait_for("the session", lambda: list(self.live.iterdir()))
        launcher.terminate()
        launcher.wait(timeout=20)
        self.assertEqual(list(self.live.iterdir()), [])
        self.assertIn("stopped: TERM", self.log("treatment.s1-report.1"))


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
