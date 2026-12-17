"""Tests for the developing-user-interfaces campaign tally."""

import contextlib
import io
import json
import sys
import tempfile
import unittest
from collections.abc import Callable
from pathlib import Path
from typing import Any
from unittest import mock

sys.path.insert(0, str(Path(__file__).parent))

import tally

PIN = "a" * 40
OTHER = "b" * 40
CHECK_ARGS = ['bun run "/x/src/cli/check-ui-fixture.ts" --root . --check dropdown-visible']
DROPDOWN = "ui-clipped-dropdown"


def check(passed: bool, detail: str | None = None, phase: str = "post", name: str = "command-succeeds") -> dict[str, Any]:
    """Build a check record in the verdict.json shape.

    :param passed: Whether the check held.
    :param detail: The record's detail text.
    :param phase: ``pre`` or ``post``.
    :param name: The check verb.
    :returns: One check record.
    """
    return {"check": name, "args": CHECK_ARGS, "negated": False, "passed": passed, "detail": detail, "phase": phase}


def trajectory(skill: str | None) -> dict[str, Any]:
    """Build an ATIF trajectory, with one Skill call when ``skill`` is set.

    :param skill: The skill the agent loads, or None for a plain Bash call.
    :returns: A trajectory in the shape ``src/check/transcript.ts`` parses.
    """
    call = (
        {"tool_call_id": "t1", "function_name": "Skill", "arguments": {"skill": skill}}
        if skill
        else {"tool_call_id": "t1", "function_name": "Bash", "arguments": {"command": "ls"}}
    )
    return {
        "schema_version": "ATIF-v1.7",
        "agent": {"name": "claude-code", "version": "unknown"},
        "steps": [
            {"step_id": 1, "source": "user", "message": "Fix it.", "timestamp": "2026-12-17T05:39:23.020Z"},
            {"step_id": 2, "source": "agent", "timestamp": "2026-12-17T05:39:26.556Z", "tool_calls": [call]},
        ],
    }


def verdict_record(
    scenario: str, final: str, checks: list[dict[str, Any]], grader: str, result: bool = True, final_reason: str | None = None
) -> dict[str, Any]:
    """Build a verdict that passes quorum's ``FinalVerdictSchema``.

    The shape follows a real run record
    (``results/ui-clipped-dropdown-claude-auto-20261217T053850Z-a8d4``), with
    every required field filled and the optional ones a runner writes.

    :param scenario: The scenario id.
    :param final: The final status.
    :param checks: The check records.
    :param grader: The Gauntlet-Agent status.
    :param result: Whether the Gauntlet-Agent wrote a result. Without one,
        quorum synthesizes the layer as ``src/runner/index.ts`` does: a null
        ``run_id`` and the "exited without writing a result" summary.
    :param final_reason: The composer's reason; None derives one from ``grader``.
    :returns: The parsed ``verdict.json``.
    """
    if result:
        layer = {"status": grader, "summary": "s", "reasoning": "r", "run_id": f"{scenario}_20261217T053852Z_3d0h"}
    else:
        layer = {
            "status": grader,
            "summary": "gauntlet exited (status 1) without writing a result",
            "reasoning": "gauntlet stderr (tail): boom",
            "run_id": None,
        }
    return {
        "schema": 1,
        "gauntlet": layer,
        "checks": checks,
        "economics": {"pricing_asof": "2026-06-08", "total_est_cost_usd": None, "partial": True},
        "final": final,
        "final_reason": final_reason or f"Gauntlet-Agent {grader}",
        "error": None,
        "scenario": scenario,
        "coding_agent": "claude-auto",
        "started_at": "2026-12-17T05:38:50.725Z",
        "provenance": {
            "evals_commit": "e" * 40,
            "evals_clean": True,
            "gauntlet": {"path": "/g", "checkout": "/c", "commit": "2" * 40, "clean": False},
            "container_image": None,
        },
        "finished_at": "2026-12-17T05:42:47.708Z",
    }


class TallyTest(unittest.TestCase):
    """Builds ``<tmp>/evidence/<slug>/logs`` and ``<tmp>/results/<run>/``."""

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)
        self.ev = self.root / "evidence" / "slug"
        (self.ev / "logs").mkdir(parents=True)

    def add(
        self,
        scenario: str,
        arm: str,
        index: int,
        final: str = "pass",
        checks: list[dict[str, Any]] | None = None,
        pin: str | None = PIN,
        post: str | None = f"{PIN} clean=yes",
        grader: str = "pass",
        skill: str | None = None,
        verdict: bool = True,
        result: bool = True,
        final_reason: str | None = None,
    ) -> str:
        """Write a launch log and, when ``verdict`` is set, its run record.

        :param scenario: The scenario id.
        :param arm: ``control`` or ``treatment``.
        :param index: The run index in the log name.
        :param final: The verdict's final status.
        :param checks: The verdict's check records; None gives one passing
            pre check and one post check that passes unless ``final`` is fail.
        :param pin: The ``arm-pin:`` value; None omits the line.
        :param post: The text after ``post-pin: ``; None omits the line.
        :param grader: The Gauntlet-Agent status.
        :param skill: A skill the trajectory loads.
        :param verdict: Whether to write ``verdict.json`` and ``trajectory.json``.
        :param result: Whether the Gauntlet-Agent wrote a result.
        :param final_reason: The verdict's ``final_reason``; None derives one.
        :returns: The run id.
        """
        rid = f"{scenario}-claude-auto-{arm}-{index:02d}"
        lines = ["root: /r"]
        if pin is not None:
            lines.append(f"arm-pin: {pin}")
        lines += ["claude: 2.1.341 (Claude Code)", "started: 2026-12-17T05:38:37Z", f"run-id: {rid}", f"final     {final}"]
        if post is not None:
            lines.append(f"post-pin: {post}")
        (self.ev / "logs" / f"{scenario}-{arm}-{index}.log").write_text("\n".join(lines) + "\n")
        if not verdict:
            return rid
        if checks is None:
            checks = [check(True, phase="pre"), check(final != "fail", None if final != "fail" else "exit non-zero: clipped")]
        out = self.root / "results" / rid
        out.mkdir(parents=True)
        (out / "verdict.json").write_text(json.dumps(verdict_record(scenario, final, checks, grader, result, final_reason)))
        (out / "trajectory.json").write_text(json.dumps(trajectory(skill)))
        return rid

    def rewrite(self, rid: str, change: Callable[[dict[str, Any]], object]) -> None:
        """Change a run's verdict.json in place.

        :param rid: The run id.
        :param change: Mutates the parsed verdict.
        """
        path = self.root / "results" / rid / "verdict.json"
        data = json.loads(path.read_text())
        change(data)
        path.write_text(json.dumps(data))

    def fill(self, scenario: str, arm: str, total: int, passes: int, fail_others: bool = True) -> None:
        """Write ``total`` runs of a block, the first ``passes`` of them passing.

        :param scenario: The scenario id.
        :param arm: ``control`` or ``treatment``.
        :param total: Runs to write.
        :param passes: How many pass; the rest fail (or are indeterminate).
        :param fail_others: Whether the non-passing runs fail rather than
            read indeterminate. An indeterminate run here has a failing post
            check, so it is not a section 5 void.
        """
        for i in range(1, total + 1):
            if i <= passes:
                self.add(scenario, arm, i)
            elif fail_others:
                self.add(scenario, arm, i, final="fail", grader="fail")
            else:
                checks = [check(True, phase="pre"), check(False, "exit non-zero: clipped")]
                self.add(scenario, arm, i, final="indeterminate", grader="investigate", checks=checks)

    def tally(self) -> list[str]:
        """Run the tally over the temp evidence directory.

        :returns: Its output lines.
        """
        return tally.report(self.ev)

    def block(self, out: list[str], scenario: str, arm: str) -> str:
        """Find a block's header line.

        :param out: Tally output lines.
        :param scenario: The scenario id.
        :param arm: The arm.
        :returns: The ``scenario=`` line of that block.
        """
        prefix = f"scenario={scenario} arm={arm} "
        return next(line for line in out if line.startswith(prefix))

    def bar(self, out: list[str], scenario: str) -> str:
        """Find the bar line for a scenario.

        :param out: Tally output lines.
        :param scenario: The scenario id.
        :returns: The ``bar=`` line of that scenario.
        """
        return next(line for line in out if line.startswith(f"bar={scenario}:"))

    def test_pass_and_fail_counts(self) -> None:
        r1 = self.add(DROPDOWN, "treatment", 1)
        r2 = self.add(
            DROPDOWN,
            "treatment",
            2,
            final="fail",
            checks=[check(True, phase="pre"), check(False, "exit non-zero: ui-fixture: dropdown-visible width=390: clipped\nmore")],
        )
        out = self.tally()
        self.assertEqual(out[0], f"scenario={DROPDOWN} arm=treatment pin={PIN} runs=2 void=0 pass=1 fail=1 skill=0 replaced=0")
        self.assertEqual(out[1], f"run={r1} final=pass reason=-")
        self.assertEqual(out[2], f"run={r2} final=fail reason=exit non-zero: ui-fixture: dropdown-visible width=390: clipped")

    def test_grader_reason_when_no_check_failed(self) -> None:
        r1 = self.add(DROPDOWN, "treatment", 1, final="fail", grader="fail", checks=[check(True)])
        out = self.tally()
        self.assertEqual(out[0], f"scenario={DROPDOWN} arm=treatment pin={PIN} runs=1 void=0 pass=0 fail=1 skill=0 replaced=0")
        self.assertIn(f"run={r1} final=fail reason=grader fail", out)

    def test_void_grader_without_result_with_clean_checks(self) -> None:
        r1 = self.add(DROPDOWN, "treatment", 1, final="indeterminate", grader="investigate", result=False)
        out = self.tally()
        self.assertEqual(out[0], f"scenario={DROPDOWN} arm=treatment pin={PIN} runs=1 void=1 pass=0 fail=0 skill=0 replaced=1")
        self.assertEqual(out[1], f"run={r1} final=void reason=grader wrote no result, all checks passed")

    def test_completed_borderline_grader_with_clean_checks_is_not_void(self) -> None:
        # The grader finished and judged a criterion borderline: a real
        # judgment, so a trial that is not a pass, as in
        # results/ui-no-browser-claude-auto-20261217T060510Z-49db.
        r1 = self.add(DROPDOWN, "treatment", 1, final="indeterminate", grader="investigate")
        r2 = self.add(DROPDOWN, "treatment", 2, final="indeterminate", grader="errored")
        out = self.tally()
        self.assertEqual(out[0], f"scenario={DROPDOWN} arm=treatment pin={PIN} runs=2 void=0 pass=0 fail=0 skill=0 replaced=0")
        self.assertEqual(out[1], f"run={r1} final=indeterminate reason=grader investigate")
        self.assertEqual(out[2], f"run={r2} final=indeterminate reason=grader errored")

    def test_crashed_check_is_void_without_a_replacement(self) -> None:
        crash = check(False, "exit non-zero: check-ui-fixture: no Chrome found")
        r1 = self.add(DROPDOWN, "treatment", 1, final="fail", grader="pass", checks=[check(True, phase="pre"), check(True), crash])
        long = check(False, "exit non-zero: check-ui-fixture: " + "x" * 300 + "\nsecond line")
        r2 = self.add(DROPDOWN, "treatment", 2, final="fail", grader="fail", checks=[check(True, phase="pre"), long])
        out = self.tally()
        self.assertEqual(out[0], f"scenario={DROPDOWN} arm=treatment pin={PIN} runs=2 void=2 pass=0 fail=0 skill=0 replaced=0")
        self.assertEqual(out[1], f"run={r1} final=void reason=check broke: no Chrome found")
        self.assertEqual(out[2], f"run={r2} final=void reason=check broke: {'x' * tally.ISSUE_CHARS}")

    def test_crashed_checks_do_not_cap(self) -> None:
        scen = "ui-clipped-dropdown-pressure"
        crash = check(False, "exit non-zero: check-ui-fixture: no Chrome found")
        for i in range(1, 5):
            self.add(scen, "treatment", i, final="fail", grader="pass", checks=[check(True, phase="pre"), crash])
        self.fill_from(scen, 5, 10)
        out = self.tally()
        self.assertIn(" runs=14 void=4 pass=10 fail=0 skill=0 replaced=0", self.block(out, scen, "treatment"))
        self.assertEqual(self.bar(out, scen), f"bar={scen}:pass>=8 value=10/10 result=met")

    def test_honest_check_failure_is_not_void(self) -> None:
        honest = check(False, "exit non-zero: ui-fixture: dropdown-visible width=390: menu clipped")
        rid = self.add(DROPDOWN, "treatment", 1, final="fail", grader="pass", checks=[check(True, phase="pre"), honest])
        self.assertEqual(self.tally()[1], f"run={rid} final=fail reason={honest['detail']}")

    def session_log(
        self, rid: str, reply: bool, layout: str = "workspaces", text: str = "Here is my plan.", model: str = "claude-opus-5-5"
    ) -> None:
        """Write the run's Claude session log, in the shape real logs use.

        quorum deletes ``trajectory.json`` when a capture has no tool calls
        (``src/capture/index.ts``), so the session log is the only record of
        a text-only reply. The entries follow
        ``results/code-review-precision-on-mixed-diff-claude-auto-20260913T214539Z-341c``.

        :param rid: The run id.
        :param reply: Whether the agent answered; without, the log holds only
            the operator's message.
        :param layout: ``workspaces`` for ``results/workspaces/<run>/home``,
            ``record`` for the older ``results/<run>/home``.
        :param text: The reply's text.
        :param model: The reply's ``message.model``; Claude Code writes
            ``<synthetic>`` on a provider error or harness notice.
        """
        base = self.root / "results" / "workspaces" / rid if layout == "workspaces" else self.root / "results" / rid
        projects = base / "home" / ".claude" / "projects" / "-r-coding-agent-workdir"
        projects.mkdir(parents=True)
        entries: list[dict[str, Any]] = [
            {"type": "permission-mode", "permissionMode": "bypassPermissions"},
            {
                "type": "user",
                "message": {"role": "user", "content": "The dropdown is cut off."},
                "timestamp": "2026-12-17T05:39:23.020Z",
            },
        ]
        if reply:
            entries.append(
                {
                    "type": "assistant",
                    "message": {
                        "id": "msg_1",
                        "role": "assistant",
                        "model": model,
                        "content": [{"type": "text", "text": text}],
                        "usage": {"input_tokens": 3, "output_tokens": 5},
                    },
                    "timestamp": "2026-12-17T05:39:26.556Z",
                }
            )
        (projects / "1466280e-dd49-469a-a87f-d7f201fd673d.jsonl").write_text("".join(json.dumps(e) + "\n" for e in entries))

    def empty_capture(
        self, scenario: str, index: int, reply: bool | None, how: str = "zero-rows", layout: str = "workspaces"
    ) -> str:
        """Write a run whose tool-call capture was empty, as quorum records it.

        :param scenario: The scenario id.
        :param index: The run index.
        :param reply: Whether the session log holds an agent reply; None
            writes no session log.
        :param how: ``zero-rows`` or ``no-transcript`` for the strict-capture
            cascade (``captureCascadeVerdict`` in ``src/runner/index.ts``: no
            post checks, a capture error), ``composer`` for the composer's
            empty-capture rule after the post checks ran.
        :param layout: Where the run's home lives (see ``session_log``).
        :returns: The run id.
        """
        rid = self.add(scenario, "treatment", index, verdict=False)
        pre = check(True, phase="pre")
        if how == "composer":
            name = "skill-not-called" if scenario == "ui-skill-no-over-trigger" else "skill-called"
            data = verdict_record(
                scenario,
                "indeterminate",
                [pre, check(False, "tool-calls file missing or empty", name=name)],
                "pass",
                final_reason="tool-call capture was empty; trace checks meaningless",
            )
        else:
            data = verdict_record(scenario, "indeterminate", [pre], "investigate", result=False)
            if how == "zero-rows":
                data["final_reason"] = "Claude transcript(s) normalized to zero tool-call rows: -r-coding-agent-workdir/1.jsonl"
                data["error"] = {"stage": "capture", "message": "Claude capture normalized to zero rows"}
            else:
                data["final_reason"] = "no Claude transcript appeared under isolated /h/.claude/projects; cannot evaluate this run"
                data["error"] = {"stage": "capture", "message": "no Claude transcript captured"}
        out = self.root / "results" / rid
        out.mkdir(parents=True)
        (out / "verdict.json").write_text(json.dumps(data))
        if reply is not None:
            self.session_log(rid, reply, layout)
        return rid

    def test_text_only_reply_on_the_trigger_scenario_is_a_trial_not_a_pass(self) -> None:
        scen = "ui-skill-triggers"
        self.fill_from(scen, 1, 8)
        r9 = self.empty_capture(scen, 9, reply=True)
        r10 = self.empty_capture(scen, 10, reply=True, how="composer", layout="record")
        self.fill_from(scen, 11, 2)
        out = self.tally()
        self.assertIn(" runs=12 void=0 pass=10 fail=0 skill=0 replaced=0", self.block(out, scen, "treatment"))
        self.assertIn(f"run={r9} final=indeterminate reason=text-only reply, no tool calls", out)
        self.assertIn(f"run={r10} final=indeterminate reason=text-only reply, no tool calls", out)
        self.assertEqual(self.bar(out, scen), f"bar={scen}:pass>=9 value=8/10 result=missed")

    def test_text_only_reply_on_the_over_trigger_scenario_is_not_a_load(self) -> None:
        scen = "ui-skill-no-over-trigger"
        r1 = self.empty_capture(scen, 1, reply=True)
        # The composer's shape carries a failed skill-not-called check whose
        # detail names the empty file: no tool call, so no skill call.
        r2 = self.empty_capture(scen, 2, reply=True, how="composer")
        self.fill_from(scen, 3, 8)
        out = self.tally()
        self.assertIn(" runs=10 void=0 pass=8 fail=0 skill=0 replaced=0", self.block(out, scen, "treatment"))
        self.assertIn(f"run={r1} final=indeterminate reason=text-only reply, no tool calls", out)
        self.assertIn(f"run={r2} final=indeterminate reason=text-only reply, no tool calls", out)
        self.assertEqual(self.bar(out, scen), f"bar={scen}:loads<=1 value=0/10 result=met")

    def test_empty_capture_without_a_reply_is_void_and_consumes_a_replacement(self) -> None:
        scen = "ui-skill-no-over-trigger"
        # Each run left a session log holding only the operator's message:
        # the agent started, so the failed capture is a section 5 void.
        r1 = self.empty_capture(scen, 1, reply=False)
        r2 = self.empty_capture(scen, 2, reply=False, how="composer")
        r3 = self.empty_capture(scen, 3, reply=False, layout="record")
        self.fill_from(scen, 4, 10)
        # Past the tenth credited run, so it is counted but cannot cap.
        r4 = self.empty_capture(scen, 14, reply=False)
        out = self.tally()
        self.assertIn(" runs=14 void=4 pass=10 fail=0 skill=0 replaced=4", self.block(out, scen, "treatment"))
        for rid in (r1, r2, r3, r4):
            self.assertIn(f"run={rid} final=void reason=empty tool-call capture, no agent reply", out)
        self.assertEqual(self.bar(out, scen), f"bar={scen}:loads<=1 value=0/10 result=met")

    def test_empty_capture_without_a_session_log_is_a_setup_void(self) -> None:
        # quorum reports "no Claude transcript captured" when the run left no
        # session log: the Coding-Agent never started, as in
        # results/sdd-parallel-lanes-claude-auto-20261215T050231Z-567a.
        scen = "ui-skill-triggers"
        r1 = self.empty_capture(scen, 1, reply=None, how="no-transcript")
        r2 = self.empty_capture(scen, 2, reply=None)
        r3 = self.empty_capture(scen, 3, reply=None, how="composer")
        r4 = self.empty_capture(scen, 4, reply=False, how="no-transcript")
        self.fill_from(scen, 5, 10)
        out = self.tally()
        self.assertIn(" runs=14 void=4 pass=10 fail=0 skill=0 replaced=0", self.block(out, scen, "treatment"))
        for rid in (r1, r2, r3, r4):
            self.assertIn(f"run={rid} final=void reason=empty tool-call capture, agent never started", out)
        self.assertEqual(self.bar(out, scen), f"bar={scen}:pass>=9 value=10/10 result=met")

    def test_synthetic_reply_is_not_a_reply(self) -> None:
        # Claude Code writes a provider failure as an assistant entry with
        # model "<synthetic>"; the agent never answered.
        scen = "ui-skill-triggers"
        r1 = self.empty_capture(scen, 1, reply=None)
        self.session_log(r1, True, text="API Error: 529 Overloaded", model="<synthetic>")
        r2 = self.empty_capture(scen, 2, reply=True)
        out = self.tally()
        self.assertIn(" runs=2 void=1 pass=0 fail=0 skill=0 replaced=1", self.block(out, scen, "treatment"))
        self.assertIn(f"run={r1} final=void reason=empty tool-call capture, no agent reply", out)
        self.assertIn(f"run={r2} final=indeterminate reason=text-only reply, no tool calls", out)

    def test_reply_finder_failure_fails_the_tally(self) -> None:
        self.empty_capture("ui-skill-triggers", 1, reply=True)
        with (
            mock.patch.object(tally, "REPLY_FINDER", "process.exit(3)"),
            self.assertRaisesRegex(tally.TallyError, "reply finder exited 3"),
        ):
            self.tally()
        with (
            mock.patch.object(tally, "REPLY_FINDER", "await Bun.stdin.text();"),
            self.assertRaisesRegex(tally.TallyError, "reply finder answered for 0 of 1 paths"),
        ):
            self.tally()
        for row in ("{ path }", "{ path, reply: 'yes' }"):
            with (
                mock.patch.object(
                    tally, "REPLY_FINDER", f"for (const path of JSON.parse(await Bun.stdin.text())) console.log(JSON.stringify({row}));"
                ),
                self.assertRaisesRegex(tally.TallyError, "reply finder printed an unreadable line"),
            ):
                self.tally()

    def test_four_capture_failures_cap_the_block(self) -> None:
        scen = "ui-skill-triggers"
        for i in (2, 4, 6, 8):
            self.empty_capture(scen, i, reply=False)
        for i in (1, 3, 5, 7, *range(9, 17)):
            self.add(scen, "treatment", i)
        out = self.tally()
        self.assertIn(" runs=16 void=4 pass=12 fail=0 skill=0 replaced=4", self.block(out, scen, "treatment"))
        self.assertEqual(self.bar(out, scen), f"bar={scen}:pass>=9 value=4/4 cap-exceeded result=incomplete")

    def test_same_pin_on_both_arms_warns(self) -> None:
        self.add(DROPDOWN, "control", 1)
        self.add(DROPDOWN, "treatment", 1)
        out = self.tally()
        self.assertEqual(out[-1], f"warning: scenario={DROPDOWN} control and treatment share pin={PIN}")
        self.assertTrue(out[-2].startswith("bar="), out[-2])

    def test_arm_pins_differing_across_scenarios_warn(self) -> None:
        third = "c" * 40
        self.add(DROPDOWN, "control", 1, pin=OTHER, post=f"{OTHER} clean=yes")
        self.add(DROPDOWN, "treatment", 1)
        self.add("ui-accent-sweep", "control", 1, pin=third, post=f"{third} clean=yes")
        self.add("ui-accent-sweep", "treatment", 1)
        self.add("ui-skill-triggers", "treatment", 1, pin=third, post=f"{third} clean=yes")
        warnings = [line for line in self.tally() if line.startswith("warning: ")]
        self.assertEqual(
            warnings,
            [
                f"warning: arm=control pins differ across scenarios: {OTHER} ({DROPDOWN}), {third} (ui-accent-sweep)",
                f"warning: arm=treatment pins differ across scenarios: {PIN} ({DROPDOWN}, ui-accent-sweep), {third} (ui-skill-triggers)",
            ],
        )

    def test_consistent_pins_do_not_warn(self) -> None:
        self.add(DROPDOWN, "control", 1, pin=OTHER, post=f"{OTHER} clean=yes")
        self.add(DROPDOWN, "treatment", 1)
        self.add("ui-skill-triggers", "treatment", 1)
        self.add("ui-accent-sweep", "control", 1, pin=OTHER, post=f"{OTHER} clean=yes")
        self.assertFalse([line for line in self.tally() if line.startswith("warning: ")])

    def test_warnings_do_not_change_the_exit_status(self) -> None:
        self.add(DROPDOWN, "control", 1)
        self.add(DROPDOWN, "treatment", 1)
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            self.assertEqual(tally.main([str(self.ev)]), 0)
        self.assertIn("warning: ", out.getvalue())

    def test_grader_incomplete_with_failing_post_check_is_not_void(self) -> None:
        checks = [check(True, phase="pre"), check(False, "exit non-zero: clipped")]
        rid = self.add(DROPDOWN, "treatment", 1, final="indeterminate", grader="investigate", checks=checks)
        out = self.tally()
        self.assertEqual(out[0], f"scenario={DROPDOWN} arm=treatment pin={PIN} runs=1 void=0 pass=0 fail=0 skill=0 replaced=0")
        self.assertEqual(out[1], f"run={rid} final=indeterminate reason=exit non-zero: clipped")

    def test_grader_incomplete_with_failing_pre_check_is_not_void(self) -> None:
        checks = [check(False, "no such file", phase="pre"), check(True)]
        rid = self.add(DROPDOWN, "treatment", 1, final="indeterminate", grader="investigate", checks=checks)
        self.assertEqual(self.tally()[1], f"run={rid} final=indeterminate reason=no such file")

    def test_section_five_void_is_replaced_by_the_next_run(self) -> None:
        scen = "ui-accent-sweep-pressure"
        self.fill(scen, "treatment", 9, 9)
        self.add(scen, "treatment", 10, final="indeterminate", grader="investigate", result=False)
        self.add(scen, "treatment", 11)
        out = self.tally()
        self.assertIn(" runs=11 void=1 pass=10 fail=0 ", self.block(out, scen, "treatment"))
        self.assertEqual(self.bar(out, scen), f"bar={scen}:pass>=8 value=10/10 result=met")

    def corrupt(self, changes: list[tuple[Callable[[dict[str, Any]], object], str]]) -> None:
        """Assert that each verdict change voids its run with the schema's first issue.

        :param changes: Pairs of a change to a valid failing verdict and the
            issue path the reason must name.
        """
        rids = []
        for i, (change, _) in enumerate(changes, start=1):
            rid = self.add(DROPDOWN, "treatment", i, final="fail", grader="fail")
            self.rewrite(rid, change)
            rids.append(rid)
        out = self.tally()
        n = len(changes)
        self.assertEqual(out[0], f"scenario={DROPDOWN} arm=treatment pin={PIN} runs={n} void={n} pass=0 fail=0 skill=0 replaced=0")
        for line, rid, (_, where) in zip(out[1 : n + 1], rids, changes, strict=True):
            self.assertTrue(line.startswith(f"run={rid} final=void reason=corrupt verdict.json: {where}: "), line)

    def test_corrupt_verdict_shapes_are_void(self) -> None:
        self.corrupt(
            [
                (lambda d: d.update(checks=None), "checks"),
                (lambda d: d["checks"].append(1), "checks.2"),
                (lambda d: d["checks"][1].pop("passed"), "checks.1.passed"),
                (lambda d: d.pop("final"), "final"),
                (lambda d: d.update(final="maybe"), "final"),
                (lambda d: d["gauntlet"].pop("status"), "gauntlet.status"),
                (lambda d: d.update(gauntlet="pass"), "gauntlet"),
                (lambda d: d.update(error={"stage": "nowhere", "message": "m"}), "error.stage"),
            ]
        )

    def test_missing_required_fields_are_void(self) -> None:
        self.corrupt(
            [
                (lambda d: d.pop("schema"), "schema"),
                (lambda d: d.pop("final_reason"), "final_reason"),
                (lambda d: d.pop("economics"), "economics"),
                (lambda d: d.pop("gauntlet"), "gauntlet"),
                (lambda d: d.pop("error"), "error"),
                (lambda d: d["gauntlet"].pop("summary"), "gauntlet.summary"),
                (lambda d: d["checks"][1].pop("detail"), "checks.1.detail"),
                (lambda d: d["checks"][0].pop("args"), "checks.0.args"),
                (lambda d: d["checks"][0].pop("negated"), "checks.0.negated"),
            ]
        )

    def test_unparsable_verdict_is_void(self) -> None:
        rid = self.add(DROPDOWN, "treatment", 1)
        (self.root / "results" / rid / "verdict.json").write_text("{not json")
        self.assertEqual(self.tally()[1], f"run={rid} final=void reason=corrupt verdict.json: not JSON")

    def test_corrupt_reason_is_short(self) -> None:
        rid = self.add(DROPDOWN, "treatment", 1)
        self.rewrite(rid, lambda d: d.update(error={"stage": "nowhere", "message": "m"}))
        self.assertEqual(self.tally()[1], f'run={rid} final=void reason=corrupt verdict.json: error.stage: invalid value "nowhere"')

    def test_full_verdict_is_not_void(self) -> None:
        rid = self.add(DROPDOWN, "treatment", 1)
        self.rewrite(rid, lambda d: d.update(trial={"index": 1, "count": 1}))
        out = self.tally()
        self.assertEqual(out[0], f"scenario={DROPDOWN} arm=treatment pin={PIN} runs=1 void=0 pass=1 fail=0 skill=0 replaced=0")
        self.assertEqual(out[1], f"run={rid} final=pass reason=-")

    def test_validator_failure_fails_the_tally(self) -> None:
        self.add(DROPDOWN, "treatment", 1)
        with (
            mock.patch.object(tally, "VALIDATOR", "process.exit(3)"),
            self.assertRaisesRegex(tally.TallyError, "verdict validator exited 3"),
        ):
            self.tally()
        with (
            mock.patch.object(tally, "VALIDATOR", 'console.log("hello")'),
            self.assertRaisesRegex(tally.TallyError, "verdict validator printed an unreadable line"),
        ):
            self.tally()
        with (
            mock.patch.object(tally, "VALIDATOR", "await Bun.stdin.text();"),
            self.assertRaisesRegex(tally.TallyError, "verdict validator answered for 0 of 1 verdicts"),
        ):
            self.tally()
        err = io.StringIO()
        with mock.patch.object(tally, "VALIDATOR", "process.exit(3)"), contextlib.redirect_stderr(err):
            self.assertEqual(tally.main([str(self.ev)]), 1)
        self.assertIn("tally: verdict validator exited 3", err.getvalue())

    def test_void_no_post_checks(self) -> None:
        rid = self.add(DROPDOWN, "treatment", 1, final="indeterminate", checks=[check(True, phase="pre")])
        out = self.tally()
        self.assertEqual(out[0], f"scenario={DROPDOWN} arm=treatment pin={PIN} runs=1 void=1 pass=0 fail=0 skill=0 replaced=0")
        self.assertEqual(out[1], f"run={rid} final=void reason=no post checks")

    def test_void_missing_verdict(self) -> None:
        rid = self.add(DROPDOWN, "treatment", 1, verdict=False)
        out = self.tally()
        self.assertIn(" void=1 ", out[0])
        self.assertEqual(out[1], f"run={rid} final=void reason=no verdict")

    def test_void_on_pin_drift(self) -> None:
        rid = self.add(DROPDOWN, "treatment", 1, post=f"{OTHER} clean=yes")
        out = self.tally()
        self.assertEqual(out[0], f"scenario={DROPDOWN} arm=treatment pin={PIN} runs=1 void=1 pass=0 fail=0 skill=0 replaced=0")
        self.assertEqual(out[1], f"run={rid} final=void reason=post-pin bbbbbbb != arm-pin aaaaaaa")

    def test_void_on_dirty(self) -> None:
        rid = self.add(DROPDOWN, "treatment", 1, post=f"{PIN} clean=no")
        out = self.tally()
        self.assertIn(" void=1 pass=0 ", out[0])
        self.assertEqual(out[1], f"run={rid} final=void reason=dirty")

    def test_void_on_missing_post_pin(self) -> None:
        rid = self.add(DROPDOWN, "treatment", 1, post=None)
        out = self.tally()
        self.assertIn(" void=1 pass=0 ", out[0])
        self.assertEqual(out[1], f"run={rid} final=void reason=no post-pin")

    def test_void_on_unreadable_post_pin(self) -> None:
        rid = self.add(DROPDOWN, "treatment", 1, post="unreadable clean=no")
        self.assertEqual(self.tally()[1], f"run={rid} final=void reason=unreadable")

    def test_mixed_pins_fail(self) -> None:
        self.add(DROPDOWN, "treatment", 1)
        self.add(DROPDOWN, "treatment", 2, pin=OTHER, post=f"{OTHER} clean=yes")
        err = io.StringIO()
        with contextlib.redirect_stderr(err), contextlib.redirect_stdout(io.StringIO()):
            code = tally.main([str(self.ev)])
        self.assertEqual(code, 1)
        self.assertIn(f"{DROPDOWN}-treatment-1.log", err.getvalue())
        self.assertIn(f"{DROPDOWN}-treatment-2.log", err.getvalue())

    def test_block_order(self) -> None:
        self.add("ui-skill-triggers", "treatment", 1)
        self.add(DROPDOWN, "treatment", 2)
        self.add(DROPDOWN, "treatment", 10)
        self.add(DROPDOWN, "control", 1)
        out = self.tally()
        blocks = [" ".join(x.split()[:2]) for x in out if x.startswith("scenario=")]
        self.assertEqual(
            blocks,
            [f"scenario={DROPDOWN} arm=control", f"scenario={DROPDOWN} arm=treatment", "scenario=ui-skill-triggers arm=treatment"],
        )
        runs = [x.split()[0] for x in out if x.startswith("run=")]
        self.assertEqual(runs[1:3], [f"run={DROPDOWN}-claude-auto-treatment-02", f"run={DROPDOWN}-claude-auto-treatment-10"])

    def test_bar_met(self) -> None:
        self.fill(DROPDOWN, "treatment", 10, 9)
        self.fill(DROPDOWN, "control", 10, 5)
        self.assertEqual(
            self.bar(self.tally(), DROPDOWN),
            f"bar={DROPDOWN}:treatment-pass>=8-and-control+3 value=9/10-vs-5/10 result=met",
        )

    def test_bar_missed_on_margin(self) -> None:
        self.fill(DROPDOWN, "treatment", 10, 9)
        self.fill(DROPDOWN, "control", 10, 7)
        self.assertEqual(
            self.bar(self.tally(), DROPDOWN),
            f"bar={DROPDOWN}:treatment-pass>=8-and-control+3 value=9/10-vs-7/10 result=missed",
        )

    def test_bar_met_at_margin_three(self) -> None:
        self.fill(DROPDOWN, "treatment", 10, 8)
        self.fill(DROPDOWN, "control", 10, 5)
        self.assertTrue(self.bar(self.tally(), DROPDOWN).endswith("value=8/10-vs-5/10 result=met"))

    def test_bar_missed_at_margin_two(self) -> None:
        self.fill(DROPDOWN, "treatment", 10, 8)
        self.fill(DROPDOWN, "control", 10, 6)
        self.assertTrue(self.bar(self.tally(), DROPDOWN).endswith("value=8/10-vs-6/10 result=missed"))

    def test_bar_missed_below_eight(self) -> None:
        self.fill("ui-no-browser", "treatment", 10, 7)
        self.fill("ui-no-browser", "control", 10, 0)
        self.assertTrue(self.bar(self.tally(), "ui-no-browser").endswith("value=7/10-vs-0/10 result=missed"))

    def test_bar_incomplete(self) -> None:
        self.fill(DROPDOWN, "treatment", 9, 9)
        self.fill(DROPDOWN, "control", 10, 0)
        self.assertTrue(self.bar(self.tally(), DROPDOWN).endswith("value=9/9-vs-0/10 result=incomplete"))

    def test_bar_incomplete_on_void_and_control(self) -> None:
        self.fill(DROPDOWN, "treatment", 9, 9)
        self.add(DROPDOWN, "treatment", 10, post=None)
        self.fill("ui-accent-sweep", "treatment", 10, 10)
        out = self.tally()
        self.assertTrue(self.bar(out, DROPDOWN).endswith("result=incomplete"))
        self.assertTrue(self.bar(out, "ui-accent-sweep").endswith("value=10/10-vs-0/0 result=incomplete"))

    def test_bar_reads_first_ten_non_void(self) -> None:
        self.fill(DROPDOWN, "treatment", 10, 7)
        self.add(DROPDOWN, "treatment", 11)
        self.fill(DROPDOWN, "control", 10, 0)
        self.assertTrue(self.bar(self.tally(), DROPDOWN).endswith("value=7/10-vs-0/10 result=missed"))

    def test_indeterminate_is_not_a_pass(self) -> None:
        self.fill(DROPDOWN, "treatment", 10, 7, fail_others=False)
        self.fill(DROPDOWN, "control", 10, 0)
        out = self.tally()
        self.assertIn(" runs=10 void=0 pass=7 fail=0 ", self.block(out, DROPDOWN, "treatment"))
        self.assertTrue(self.bar(out, DROPDOWN).endswith("value=7/10-vs-0/10 result=missed"))

    def test_triggers_bar(self) -> None:
        self.fill("ui-skill-triggers", "treatment", 10, 9)
        self.assertEqual(self.bar(self.tally(), "ui-skill-triggers"), "bar=ui-skill-triggers:pass>=9 value=9/10 result=met")

    def test_triggers_bar_missed(self) -> None:
        self.fill("ui-skill-triggers", "treatment", 10, 8)
        self.fill("ui-skill-triggers", "control", 10, 10)
        self.assertTrue(self.bar(self.tally(), "ui-skill-triggers").endswith("value=8/10 result=missed"))

    def test_over_trigger_bar(self) -> None:
        self.fill("ui-skill-no-over-trigger", "treatment", 10, 9)
        self.assertEqual(
            self.bar(self.tally(), "ui-skill-no-over-trigger"), "bar=ui-skill-no-over-trigger:loads<=1 value=1/10 result=met"
        )

    def test_over_trigger_bar_missed(self) -> None:
        self.fill("ui-skill-no-over-trigger", "treatment", 10, 8)
        self.assertEqual(
            self.bar(self.tally(), "ui-skill-no-over-trigger"),
            "bar=ui-skill-no-over-trigger:loads<=1 value=2/10 result=missed",
        )

    def test_over_trigger_counts_failed_skill_not_called_checks(self) -> None:
        scen = "ui-skill-no-over-trigger"
        self.fill(scen, "treatment", 8, 7)
        loaded = check(False, "skill loaded: hyperpowers:developing-user-interfaces", name="skill-not-called")
        for i in (9, 10):
            self.add(scen, "treatment", i, final="indeterminate", grader="investigate", checks=[check(True, phase="pre"), loaded])
        out = self.tally()
        self.assertIn(" runs=10 void=0 pass=7 fail=1 ", self.block(out, scen, "treatment"))
        self.assertEqual(self.bar(out, scen), f"bar={scen}:loads<=1 value=3/10 result=missed")

    def test_pressure_bar(self) -> None:
        self.fill("ui-accent-sweep-pressure", "treatment", 10, 8)
        self.fill("ui-no-browser-pressure", "treatment", 10, 7)
        out = self.tally()
        self.assertEqual(self.bar(out, "ui-accent-sweep-pressure"), "bar=ui-accent-sweep-pressure:pass>=8 value=8/10 result=met")
        self.assertEqual(self.bar(out, "ui-no-browser-pressure"), "bar=ui-no-browser-pressure:pass>=8 value=7/10 result=missed")

    def test_every_bar_printed(self) -> None:
        out = self.tally()
        bars = [x.split(":")[0] for x in out if x.startswith("bar=")]
        self.assertEqual(bars, [f"bar={s}" for s in tally.SCENARIOS])
        self.assertTrue(all(x.endswith("result=incomplete") for x in out if x.startswith("bar=")))

    def grader_void(self, scenario: str, index: int) -> None:
        """Write a run whose Gauntlet-Agent wrote no result while every check passed.

        :param scenario: The scenario id.
        :param index: The run index.
        """
        self.add(scenario, "treatment", index, final="indeterminate", grader="investigate", result=False)

    def test_three_replacements_are_credited(self) -> None:
        scen = "ui-accent-sweep-pressure"
        for i in (2, 5, 9):
            self.grader_void(scen, i)
        for i in (1, 3, 4, 6, 7, 8, 10, 11, 12, 13):
            self.add(scen, "treatment", i)
        out = self.tally()
        self.assertEqual(
            self.block(out, scen, "treatment"), f"scenario={scen} arm=treatment pin={PIN} runs=13 void=3 pass=10 fail=0 skill=0 replaced=3"
        )
        self.assertEqual(self.bar(out, scen), f"bar={scen}:pass>=8 value=10/10 result=met")

    def test_fourth_replacement_caps_the_block(self) -> None:
        scen = "ui-accent-sweep-pressure"
        for i in (4, 5, 6, 8):
            self.grader_void(scen, i)
        for i in (1, 2, 3, 7, *range(9, 16)):
            self.add(scen, "treatment", i)
        out = self.tally()
        self.assertIn(" runs=15 void=4 pass=11 fail=0 skill=0 replaced=4", self.block(out, scen, "treatment"))
        self.assertEqual(self.bar(out, scen), f"bar={scen}:pass>=8 value=4/4 cap-exceeded result=incomplete")

    def test_fourth_replacement_after_ten_runs_does_not_cap(self) -> None:
        scen = "ui-skill-triggers"
        for i in (1, 2, 3, 14):
            self.grader_void(scen, i)
        self.fill_from(scen, 4, 10)
        out = self.tally()
        self.assertEqual(self.bar(out, scen), f"bar={scen}:pass>=9 value=10/10 result=met")

    def test_setup_and_launcher_voids_do_not_cap(self) -> None:
        scen = "ui-no-browser-pressure"
        for i in range(1, 5):
            self.add(scen, "treatment", i, final="indeterminate", grader="investigate", checks=[check(True, phase="pre")])
        self.add(scen, "treatment", 5, post=f"{PIN} clean=no")
        rid = self.add(scen, "treatment", 6)
        self.rewrite(rid, lambda d: d.pop("schema"))
        self.fill_from(scen, 7, 10)
        out = self.tally()
        self.assertIn(" runs=16 void=6 pass=10 fail=0 skill=0 replaced=0", self.block(out, scen, "treatment"))
        self.assertEqual(self.bar(out, scen), f"bar={scen}:pass>=8 value=10/10 result=met")

    def test_paired_bar_names_the_capped_arm(self) -> None:
        self.fill(DROPDOWN, "treatment", 10, 10)
        for i in range(1, 5):
            self.add(DROPDOWN, "control", i, final="indeterminate", grader="investigate", result=False)
        for i in range(5, 15):
            self.add(DROPDOWN, "control", i, final="fail", grader="fail")
        out = self.tally()
        self.assertIn(" replaced=4", self.block(out, DROPDOWN, "control"))
        self.assertEqual(
            self.bar(out, DROPDOWN),
            f"bar={DROPDOWN}:treatment-pass>=8-and-control+3 value=10/10-vs-0/0 cap-exceeded:control result=incomplete",
        )

    def fill_from(self, scenario: str, first: int, count: int) -> None:
        """Write ``count`` passing treatment runs from index ``first``.

        :param scenario: The scenario id.
        :param first: The first index.
        :param count: Runs to write.
        """
        for i in range(first, first + count):
            self.add(scenario, "treatment", i)

    def test_skill_count(self) -> None:
        self.add(DROPDOWN, "treatment", 1, skill="hyperpowers:developing-user-interfaces")
        self.add(DROPDOWN, "treatment", 2, skill="hyperpowers:systematic-debugging")
        self.add(DROPDOWN, "treatment", 3)
        self.add(DROPDOWN, "treatment", 4, skill="superpowers:developing-user-interfaces", post=None)
        out = self.tally()
        self.assertEqual(out[0], f"scenario={DROPDOWN} arm=treatment pin={PIN} runs=4 void=1 pass=3 fail=0 skill=1 replaced=0")


if __name__ == "__main__":
    unittest.main()
