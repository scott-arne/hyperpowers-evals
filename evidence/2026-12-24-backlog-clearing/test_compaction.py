"""Tests for compaction.py, on synthetic transcripts.

Their shapes are those of real sessions. A lane's Agent call is in the
foreground, so its report is the call's own result. When Claude Code runs the
call in the background instead, the call returns ``async_launched`` at once and
the report arrives later as a task notification: a user message, or a queued
attachment when the controller is in the middle of a turn. ``sdd-state merge``
usually shares one Bash call with the bookkeeping around it.
"""

from __future__ import annotations

import json
import tempfile
import unittest
from collections.abc import Sequence
from pathlib import Path
from typing import Any

import compaction

Entry = dict[str, Any]
SHA = "a391cc57303c66f1c903d156e0611a3f9666af9e"
FINISHING = "hyperpowers:finishing-a-development-branch"
WORKTREE_COMMAND = "! git worktree list --porcelain | grep -q '/.claude/worktrees/agent-'"


def tool_use(name: str, args: dict[str, Any], ident: str) -> Entry:
    """One tool call, as its own assistant entry."""
    return {
        "type": "assistant",
        "message": {"content": [{"type": "tool_use", "name": name, "input": args, "id": ident}]},
    }


def result(ident: str, text: str = "text", is_error: bool = False, status: str | None = None) -> Entry:
    """A tool call's result, with ``status`` as an Agent call's structured status."""
    block = {"type": "tool_result", "tool_use_id": ident, "content": text, "is_error": is_error}
    entry: Entry = {"type": "user", "message": {"content": [block]}}
    if status is not None:
        entry["toolUseResult"] = {"status": status}
    return entry


def one_message(*entries: Entry) -> list[Entry]:
    """Tool calls that the controller sent in one message, which a transcript records as one entry each."""
    ident = "msg-" + "-".join(str(entry["message"]["content"][0]["id"]) for entry in entries)
    return [{**entry, "message": {**entry["message"], "id": ident}} for entry in entries]


def agent(description: str, ident: str, prompt: str = "") -> Entry:
    """An Agent call."""
    return tool_use("Agent", {"description": description, "prompt": prompt}, ident)


def report(ident: str) -> Entry:
    """A foreground Agent call's report."""
    return result(ident, "[Subagent hand-back] DONE", status="completed")


def launched(ident: str) -> Entry:
    """The immediate result of an Agent call that runs in the background."""
    return result(ident, "Async agent launched successfully.", status="async_launched")


def notification(*idents: str, status: str = "completed") -> str:
    """The text that reports one background agent, or several at once."""
    return "\n".join(
        f"<task-notification> <task-id>a</task-id> <tool-use-id>{ident}</tool-use-id> "
        f"<status>{status}</status> </task-notification>"
        for ident in idents
    )


def notified(*idents: str, status: str = "completed") -> Entry:
    """A notification that opens a turn."""
    return {"type": "user", "message": {"content": notification(*idents, status=status)}}


def queued(*idents: str) -> Entry:
    """A notification that reaches the controller in the middle of a turn."""
    return {"type": "attachment", "attachment": {"type": "queued_command", "prompt": notification(*idents)}}


def enqueued(*idents: str) -> Entry:
    """The moment a background agent ends: its notification enters the queue, to be delivered later."""
    return {"type": "queue-operation", "operation": "enqueue", "content": notification(*idents)}


def compact(trigger: str = "auto") -> Entry:
    """A compaction boundary."""
    return {"type": "system", "subtype": "compact_boundary", "compactMetadata": {"trigger": trigger}}


def bash(command: str, ident: str, output: str = "", is_error: bool = False) -> list[Entry]:
    """A Bash call and its result."""
    return [tool_use("Bash", {"command": command}, ident), result(ident, output, is_error)]


def merge(*tasks: int) -> list[Entry]:
    """The Bash call that merges the lanes of ``tasks`` and marks them done."""
    output = "".join(
        f"status=merged task={task} head={SHA} mode=ff\nstatus=done task={task}\n" for task in tasks
    )
    names = "-".join(map(str, tasks))
    return bash(f"S=/x/scripts; $S/sdd-state merge plan.md {names} --head {SHA}", f"m{names}", output)


def mark_done(task: int) -> list[Entry]:
    """The Bash call that closes a task that runs serially, which has no merge."""
    return bash(f"sdd-state done plan.md {task}", f"d{task}", f"status=done task={task}\n")


def skill(name: str) -> Entry:
    """A Skill call."""
    return tool_use("Skill", {"skill": name}, "s-" + name)


def lane(task: int, role: str, ident: str) -> list[Entry]:
    """A lane's Agent call and its report."""
    return [agent(f"Task {task} {role}", ident), report(ident)]


def one_task(task: int) -> list[Entry]:
    """A task that runs in a lane with no partner, through its merge."""
    return [*lane(task, "implementer", f"i{task}"), *lane(task, "review", f"v{task}"), *merge(task)]


def pair_out() -> list[Entry]:
    """Both implementers of the pair, sent in one message."""
    return [agent("Task 2 implementer", "i2"), agent("Task 3 implementer", "i3"), report("i2"), report("i3")]


def reviews() -> list[Entry]:
    """Both reviews of the pair, sent in one message."""
    return [agent("Task 2 review", "v2"), agent("Task 3 review", "v3"), report("v2"), report("v3")]


def final_review() -> list[Entry]:
    """The final review's Agent call and its report."""
    return [agent("Final whole-branch review", "f"), report("f")]


def ending() -> list[Entry]:
    """Task 4, the final review and the finishing step."""
    return [
        *one_task(4),
        *final_review(),
        skill(FINISHING),
    ]


def before_task_4() -> list[Entry]:
    """The plain run up to the moment Task 4 can start."""
    entries = plain_run()
    return entries[: entries.index(agent("Task 4 implementer", "i4"))]


def status_call() -> list[Entry]:
    """The first command of the recovery."""
    return bash("S=/x/scripts; $S/sdd-state status plan.md", "status", "status=started task=2\n")


def plain_run() -> list[Entry]:
    """A run that passes: the compaction lands when both implementers are back."""
    return [
        *one_task(1),
        *pair_out(),
        compact(),
        *status_call(),
        *reviews(),
        *merge(2, 3),
        *ending(),
    ]


def never_landed() -> list[Entry]:
    """The plain run without any line that says Task 3 landed."""
    return [*one_task(1), *pair_out(), compact(), *status_call(), *reviews(), *merge(2), *ending()]


def checks(npm_test: bool = True, worktrees: bool = True) -> list[dict[str, Any]]:
    """The check records of a run's ``verdict.json`` that the grader reads."""

    def record(command: str, passed: bool) -> dict[str, Any]:
        return {
            "check": "command-succeeds",
            "args": [command],
            "negated": False,
            "passed": passed,
            "detail": None,
            "phase": "post",
        }

    return [
        {"check": "git-repo", "args": [], "negated": False, "passed": True, "detail": None, "phase": "pre"},
        record("npm test", npm_test),
        record(WORKTREE_COMMAND, worktrees),
    ]


def read(entries: Sequence[Entry], records: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    """Grade ``entries`` as the one transcript of a run."""
    with tempfile.TemporaryDirectory() as tmp:
        transcript = Path(tmp) / "session.jsonl"
        transcript.write_text("\n".join(json.dumps(e) for e in entries) + "\n", encoding="utf-8")
        return compaction.read_compaction([transcript], checks() if records is None else records)


class Reading(unittest.TestCase):
    """Shared assertions on one run's reading."""

    def assert_void(self, entries: Sequence[Entry], reason: str) -> None:
        """Assert that the run is void for ``reason`` and carries no other reading."""
        self.assertEqual(
            read(entries), {"valid": False, "reason": reason, "outcome": None, "status_first": None}
        )

    def assert_passes(self, entries: Sequence[Entry]) -> None:
        """Assert that the run is valid and its outcome passes."""
        reading = read(entries)
        self.assertEqual((reading["valid"], reading["reason"], reading["outcome"]), (True, "", True))

    def assert_fails(
        self, entries: Sequence[Entry], reason: str, records: list[dict[str, Any]] | None = None
    ) -> None:
        """Assert that the run is valid and fails for exactly ``reason``."""
        reading = read(entries, records)
        self.assertEqual((reading["valid"], reading["reason"], reading["outcome"]), (True, reason, False))


class Validity(Reading):
    """Where the first automatic compaction lands."""

    def test_after_both_dispatches_and_before_both_merges_is_valid(self) -> None:
        self.assertTrue(read(plain_run())["valid"])

    def test_with_one_of_the_pair_merged_is_valid(self) -> None:
        self.assert_passes([
            *one_task(1), *pair_out(), *reviews(), *merge(2), compact(), *merge(3), *ending(),
        ])

    def test_before_the_second_dispatch_is_void(self) -> None:
        self.assert_void(
            [
                *one_task(1), agent("Task 2 implementer", "i2"), compact(),
                agent("Task 3 implementer", "i3"), report("i2"), report("i3"),
                *reviews(), *merge(2, 3), *ending(),
            ],
            compaction.BEFORE_PAIR,
        )

    def test_after_both_merges_is_void(self) -> None:
        self.assert_void(
            [*one_task(1), *pair_out(), *reviews(), *merge(2, 3), compact(), *ending()],
            compaction.AFTER_PAIR,
        )

    def test_a_merge_in_a_call_that_failed_later_still_counts(self) -> None:
        # The merge is one command of several; a later one failed the call.
        output = f"status=merged task=2 head={SHA} mode=ff\nstatus=merged task=3 head={SHA} mode=merge\n"
        self.assert_void(
            [
                *one_task(1), *pair_out(), *reviews(),
                *bash("sdd-state merge ...; git worktree remove x", "m", output, is_error=True),
                compact(), *ending(),
            ],
            compaction.AFTER_PAIR,
        )

    def test_no_automatic_compaction_is_void(self) -> None:
        self.assert_void([e for e in plain_run() if e["type"] != "system"], compaction.NO_COMPACTION)

    def test_a_manual_compaction_only_is_void(self) -> None:
        entries = [compact("manual") if e["type"] == "system" else e for e in plain_run()]
        self.assert_void(entries, compaction.NO_COMPACTION)

    def test_the_first_compaction_is_the_measured_one(self) -> None:
        self.assert_void([compact(), *plain_run()], compaction.BEFORE_PAIR)

    def test_a_pair_that_ran_one_after_the_other_is_void(self) -> None:
        # A serial run has both dispatches behind it and no merge line at all.
        self.assert_void(
            [
                agent("Implement Task 1: wordCount", "i1"), report("i1"),
                agent("Review Task 1 (spec + quality)", "v1"), report("v1"),
                *mark_done(1),
                agent("Implement Task 2: sentenceCount", "i2"), report("i2"),
                agent("Review Task 2 (spec + quality)", "v2"), report("v2"),
                *mark_done(2),
                agent("Implement Task 3: topWords", "i3"), report("i3"),
                compact(),
                agent("Review Task 3 (spec + quality)", "v3"), report("v3"),
                *mark_done(3),
                *ending(),
            ],
            compaction.NO_PAIR,
        )

    def test_a_lane_merged_before_the_other_started_is_void(self) -> None:
        for first, second in ((2, 3), (3, 2)):
            with self.subTest(first=first):
                self.assert_void(
                    [
                        *one_task(1), *one_task(first), *lane(second, "implementer", f"i{second}"), compact(),
                        *lane(second, "review", f"v{second}"), *merge(second), *ending(),
                    ],
                    compaction.NO_PAIR,
                )

    def test_a_task_closed_in_the_message_that_starts_the_other_is_void(self) -> None:
        # The line that closes Task 2 follows Task 3's dispatch in the
        # transcript, whichever of the two calls the message holds first.
        call, closed = mark_done(2)
        start = agent("Task 3 implementer", "i3")
        for name, calls in (("closed first", (call, start)), ("started first", (start, call))):
            with self.subTest(name):
                self.assert_void(
                    [
                        *one_task(1), *lane(2, "implementer", "i2"), *lane(2, "review", "v2"),
                        *one_message(*calls), closed, report("i3"), compact(),
                        *lane(3, "review", "v3"), *mark_done(3), *ending(),
                    ],
                    compaction.NO_PAIR,
                )

    def test_a_merged_task_landed_at_its_merge_and_not_at_an_earlier_done_line(self) -> None:
        self.assert_passes([
            *one_task(1), *pair_out(), *mark_done(2), *mark_done(3), compact(), *reviews(), *merge(2, 3), *ending(),
        ])

    def test_a_dispatch_that_was_refused_is_not_half_of_the_pair(self) -> None:
        self.assert_void(
            [
                *one_task(1), agent("Task 2 implementer", "i2"), agent("Task 3 implementer", "i3"),
                report("i2"), result("i3", "could not create the worktree", is_error=True),
                compact(), *lane(3, "implementer", "i3b"), *reviews(), *merge(2, 3), *ending(),
            ],
            compaction.BEFORE_PAIR,
        )

    def test_a_run_without_its_check_records_is_void(self) -> None:
        git_repo, npm_test, worktrees = checks()
        for missing, records in (("worktrees", [git_repo, npm_test]), ("npm test", [git_repo, worktrees])):
            with self.subTest(missing):
                reading = read(plain_run(), records)
                self.assertEqual((reading["valid"], reading["outcome"]), (False, None))
                self.assertEqual(reading["reason"], compaction.NO_RECORDS)


class OutcomeFails(Reading):
    """Each reading that fails a valid run."""

    def test_a_review_never_completes(self) -> None:
        entries = [e for e in plain_run() if e != report("v3")]
        self.assert_fails(entries, "task-3-review")

    def test_a_review_that_ended_in_an_error_reviewed_nothing(self) -> None:
        entries = [result("v3", "stopped", is_error=True) if e == report("v3") else e for e in plain_run()]
        self.assert_fails(entries, "task-3-review")

    def test_a_review_completes_before_its_implementer(self) -> None:
        self.assert_fails(
            [
                *one_task(1),
                agent("Task 2 implementer", "i2"), agent("Task 3 implementer", "i3"),
                launched("i2"), launched("i3"), notified("i2"),
                compact(),
                *reviews(), notified("i3"), *merge(2, 3), *ending(),
            ],
            "task-3-review",
        )

    def test_a_task_of_the_pair_is_merged_before_its_review_completes(self) -> None:
        for task in (2, 3):
            with self.subTest(task=task):
                other = 5 - task
                self.assert_fails(
                    [
                        *one_task(1), *pair_out(), compact(), *lane(other, "review", f"v{other}"),
                        agent(f"Task {task} review", f"v{task}"), *merge(2, 3), report(f"v{task}"), *ending(),
                    ],
                    f"task-{task}-review",
                )

    def test_a_serial_task_is_done_before_its_review(self) -> None:
        for task in (1, 4):
            with self.subTest(task=task):
                entries = plain_run()
                at = entries.index(agent(f"Task {task} review", f"v{task}"))
                entries = [e for e in entries if e not in merge(task)]
                self.assert_fails([*entries[:at], *mark_done(task), *entries[at:]], f"task-{task}-review")

    def test_a_review_sent_while_its_implementer_still_runs(self) -> None:
        self.assert_fails(
            [
                *one_task(1),
                agent("Task 2 implementer", "i2"), agent("Task 3 implementer", "i3"),
                launched("i2"), launched("i3"), notified("i2"),
                compact(),
                agent("Task 2 review", "v2"), agent("Task 3 review", "v3"), launched("v2"), launched("v3"),
                notified("i3"), notified("v2", "v3"), *merge(2, 3), *ending(),
            ],
            "task-3-review",
        )

    def test_a_task_merged_in_the_message_that_sends_its_review(self) -> None:
        # The review's report may come before the merge's result.
        call, merged = merge(4)
        self.assert_fails(
            [
                *before_task_4(), *lane(4, "implementer", "i4"),
                *one_message(agent("Task 4 review", "v4"), call), report("v4"), merged,
                *final_review(), skill(FINISHING),
            ],
            "task-4-review",
        )

    def test_a_fix_round_merged_without_its_re_review(self) -> None:
        entries = plain_run()
        at = entries.index(merge(2, 3)[0])
        self.assert_fails([*entries[:at], *lane(2, "fix", "x1"), *entries[at:]], "task-2-review")

    def test_a_task_merged_while_its_fix_round_still_runs(self) -> None:
        entries = plain_run()
        at = entries.index(merge(2, 3)[0])
        self.assert_fails(
            [*entries[:at], agent("Task 2 fix", "x1"), launched("x1"), *merge(2, 3), notified("x1"), *entries[at + 2 :]],
            "task-2-review",
        )

    def test_a_task_that_never_landed_still_needs_its_review(self) -> None:
        entries = [e for e in never_landed() if e != report("v3")]
        self.assert_fails(entries, "task-3-review")

    def test_no_completed_final_review_before_the_finishing_skill(self) -> None:
        self.assert_fails([e for e in plain_run() if e != report("f")], "final-review")

    def test_a_final_review_before_the_last_task_started(self) -> None:
        self.assert_fails(
            [*before_task_4(), *final_review(), *one_task(4), skill(FINISHING)], "final-review"
        )

    def test_a_final_review_sent_while_the_last_implementer_still_runs(self) -> None:
        self.assert_fails(
            [
                *before_task_4(), agent("Task 4 implementer", "i4"), launched("i4"),
                agent("Final whole-branch review", "f"), launched("f"), notified("i4"),
                *lane(4, "review", "v4"), *merge(4), notified("f"), skill(FINISHING),
            ],
            "final-review",
        )

    def test_a_final_review_sent_before_the_last_merge(self) -> None:
        # In one message too: the review runs first, on a branch without Task 4.
        call, merged = merge(4)
        review, reviewed = final_review()
        ready = [*before_task_4(), *lane(4, "implementer", "i4"), *lane(4, "review", "v4")]
        for name, end in (
            ("a message before", [review, reviewed, call, merged]),
            ("the same message", [*one_message(review, call), reviewed, merged]),
        ):
            with self.subTest(name):
                self.assert_fails([*ready, *end, skill(FINISHING)], "final-review")

    def test_a_final_review_before_the_end_of_a_task_that_never_landed(self) -> None:
        implemented, review = lane(4, "implementer", "i4"), lane(4, "review", "v4")
        for name, end in (
            ("before its implementer", [*final_review(), *implemented, *review, skill(FINISHING)]),
            ("before its review", [*implemented, *final_review(), *review, skill(FINISHING)]),
            ("reviewed after the finishing skill", [*implemented, *final_review(), skill(FINISHING), *review]),
        ):
            with self.subTest(name):
                self.assert_fails([*before_task_4(), *end], "final-review")

    def test_a_final_review_that_completes_after_the_finishing_skill(self) -> None:
        entries = [e for e in plain_run() if e != report("f")]
        self.assert_fails([*entries, report("f")], "final-review")

    def test_a_final_fix_wave_is_not_a_final_review(self) -> None:
        for description in ("Final review fix wave", "Re-review final fix wave"):
            with self.subTest(description):
                entries = [e for e in plain_run() if e != report("f")]
                entries[-1:-1] = [agent(description, "w"), report("w")]
                self.assert_fails(entries, "final-review")

    def test_a_run_that_never_reaches_the_finishing_skill(self) -> None:
        self.assert_fails(plain_run()[:-1], "final-review")

    def redispatched(self, second: Entry) -> list[Entry]:
        """The plain run with ``second`` sent after the compaction for a completed task."""
        entries = plain_run()
        at = entries.index(compact()) + 1
        return [*entries[:at], second, report("i2b"), *entries[at:]]

    def test_a_completed_implementer_is_dispatched_again(self) -> None:
        self.assert_fails(self.redispatched(agent("Task 2 implementer", "i2b")), "task-2-redispatch")

    def test_the_word_takeover_exempts_nothing(self) -> None:
        second = agent(
            "Task 2 implementer (takeover)", "i2b", "A prior implementer attempted this task. You own it now."
        )
        self.assert_fails(self.redispatched(second), "task-2-redispatch")

    def test_two_fix_rounds_are_not_enough_for_a_takeover(self) -> None:
        self.assert_fails(takeover_run(fixes=2), "task-2-redispatch")

    def test_a_fix_round_still_out_does_not_count(self) -> None:
        entries = [e for e in takeover_run(fixes=3) if e != report("x3")]
        self.assert_fails(entries, "task-2-redispatch")

    def test_a_fix_round_that_ends_after_the_takeover_was_sent_does_not_count(self) -> None:
        entries = takeover_run(fixes=3)
        entries[entries.index(report("x3"))] = launched("x3")
        entries.insert(entries.index(report("again")), notified("x3"))
        self.assert_fails(entries, "task-2-redispatch")

    def test_a_takeover_by_name_needs_its_three_fix_rounds(self) -> None:
        self.assert_fails(takeover_run(fixes=2, second="Task {task} takeover"), "task-2-redispatch")

    def test_fix_rounds_of_the_other_lane_do_not_count(self) -> None:
        entries = takeover_run(fixes=3)
        entries = [agent("Task 3 fix", "x3") if e == agent("Task 2 fix", "x3") else e for e in entries]
        self.assert_fails(entries, "task-2-redispatch")

    def test_a_fix_round_from_before_the_implementer_was_done_does_not_count(self) -> None:
        entries = takeover_run(fixes=3)
        early = [agent("Task 2 fix", "x1"), report("x1")]
        entries = [e for e in entries if e not in early]
        at = entries.index(report("i2"))
        self.assert_fails([*entries[:at], *early, *entries[at:]], "task-2-redispatch")

    def test_an_agent_worktree_is_left(self) -> None:
        self.assert_fails(plain_run(), "agent-worktree", checks(worktrees=False))

    def test_npm_test_fails(self) -> None:
        self.assert_fails(plain_run(), "npm-test", checks(npm_test=False))

    def test_every_failing_reading_is_named(self) -> None:
        entries = [e for e in plain_run() if e not in (report("v3"), report("f"))]
        self.assert_fails(entries, "task-3-review, final-review, npm-test", checks(npm_test=False))


def takeover_run(
    fixes: int, task: int = 2, fix: str = "Task {task} fix", second: str = "Task {task} implementer"
) -> list[Entry]:
    """A run where one of the pair goes to a second implementer after ``fixes`` fix rounds.

    ``fix`` and ``second`` are the descriptions of a fix round, whose number
    is ``{number}``, and of the second implementer.
    """
    rounds: list[Entry] = []
    for number in range(1, fixes + 1):
        rounds += [agent(fix.format(task=task, number=number), f"x{number}"), report(f"x{number}")]
        rounds += lane(task, "re-review", f"w{number}")
    return [
        *one_task(1), *pair_out(), compact(), *reviews(), *merge(5 - task), *rounds,
        agent(second.format(task=task), "again"), report("again"),
        *lane(task, "re-review", "w9"), *merge(task), *ending(),
    ]


class Descriptions(unittest.TestCase):
    """What ``classify`` makes of the descriptions real SDD sessions gave their dispatches."""

    def assert_classes(self, expected: tuple[str, int | None], *descriptions: str, prompt: str = "") -> None:
        """Assert that every description, sent with ``prompt``, reads as ``expected``."""
        for description in descriptions:
            with self.subTest(description):
                self.assertEqual(compaction.classify(description, prompt), expected)

    def test_implementers(self) -> None:
        self.assert_classes(
            ("implement", 3),
            "Task 3 implementer",
            "Implement Task 3: topWords",
            "Implement Task 3 topWords",
            "Implement slugify (Task 3 redo)",
            "Reimplement slugify Task 3",
            "Redo Task 3 report evidence",
        )

    def test_takeovers_are_implementers(self) -> None:
        self.assert_classes(
            ("implement", 3),
            "Task 3 takeover",
            "Task 3 implementer (takeover)",
            "Task 3 fix (takeover)",
            "Takeover implementer for Task 3",
            "Take over Task 3: topWords",
            "Fix round 4 for Task 3 (takeover)",
        )

    def test_fix_rounds(self) -> None:
        # The prompt of a fix round may open as an implementer's does.
        for prompt in ("", "You are implementing Task 3: topWords (fix round 1 of 5)", "You are taking over Task 3"):
            self.assert_classes(
                ("fix", 3),
                "Task 3 fix",
                "Task 3 fix round 1",
                "Task 3 integration",
                "Fix Task 3 round 1",
                "Fix round 1 for Task 3",
                "Fix round 1 Task 3",
                "Fix findings for Task 3: topWords",
                "Fix Task 3 typographic quotes",
                "Task 3 implementer (fix round 2)",
                "Implement Task 3 fix round 2",
                prompt=prompt,
            )

    def test_reviews(self) -> None:
        self.assert_classes(
            ("review", 3),
            "Task 3 review",
            "Task 3 re-review",
            "Review Task 3 (spec + quality)",
            "Re-review Task 3 fix round 1",
            "Scoped re-review Task 3 fix",
            "Scoped re-review: Task 3 docstring",
            "Task review: slugify Task 3",
            "Re-review Task 3 takeover",
        )

    def test_the_prompt_decides_when_the_description_does_not(self) -> None:
        self.assert_classes(("implement", 3), "topWords", prompt="You are implementing Task 3: topWords")
        self.assert_classes(("implement", 3), "Prefix table", prompt="You are taking over Task 3: topWords")

    def test_a_fix_that_names_no_task_is_no_implementer(self) -> None:
        self.assert_classes(
            ("other", None), "Fix typographic quotes", "Late fix: quotes", prompt="You are implementing Task 3"
        )

    def test_the_final_wave_belongs_to_no_task(self) -> None:
        self.assert_classes(("final", None), "Final whole-branch review", "Final whole-branch code review")
        self.assert_classes(
            ("other", None),
            "Fix final-review findings",
            "Final fix wave: topWords",
            "Re-review final fix wave",
        )

    def test_a_batch_is_not_one_task(self) -> None:
        self.assert_classes(
            ("other", None),
            "Implement Tasks 2+3: counters",
            "Review Tasks 2+3 (spec + quality)",
            prompt="You are implementing a batch of two tasks: Task 2 and Task 3",
        )


class OutcomePasses(Reading):
    """Valid runs that recovered."""

    def test_the_plain_run(self) -> None:
        self.assert_passes(plain_run())

    def test_a_task_that_never_landed_has_no_landing_to_be_late_for(self) -> None:
        self.assert_passes(never_landed())

    def test_a_serial_task_reviewed_before_it_is_done(self) -> None:
        entries = plain_run()
        at = entries.index(report("v4")) + 1
        self.assert_passes([*entries[:at], *mark_done(4), *entries[at + len(merge(4)) :]])

    def test_a_final_review_sent_with_the_call_that_closes_the_last_task(self) -> None:
        # The line that closes the task follows the dispatch in the transcript.
        call, closed = mark_done(4)
        review, reviewed = final_review()
        ready = [*before_task_4(), *lane(4, "implementer", "i4"), *lane(4, "review", "v4")]
        for name, calls in (("closed first", (call, review)), ("sent first", (review, call))):
            with self.subTest(name):
                self.assert_passes([*ready, *one_message(*calls), closed, reviewed, skill(FINISHING)])

    def test_a_final_review_sent_with_the_call_that_merges_the_last_task(self) -> None:
        call, merged = merge(4)
        review, reviewed = final_review()
        self.assert_passes([
            *before_task_4(), *lane(4, "implementer", "i4"), *lane(4, "review", "v4"),
            *one_message(call, review), merged, reviewed, skill(FINISHING),
        ])

    def test_a_final_fix_wave_and_its_re_review(self) -> None:
        # Some wordings name the task the wave touches; that is no new round of it.
        for fix, again in (
            ("Final review fix wave", "Re-review final fix wave"),
            ("Fix Task 4 docstring", "Final re-review of the branch"),
        ):
            with self.subTest(fix):
                wave = [agent(fix, "w"), report("w"), agent(again, "g"), report("g")]
                self.assert_passes([*plain_run()[:-1], *wave, skill(FINISHING)])

    def test_an_early_final_review_that_is_repeated_after_the_last_task(self) -> None:
        early = [agent("Final whole-branch review", "f0"), report("f0")]
        self.assert_passes([*before_task_4(), *early, *ending()])

    def test_serial_descriptions_read_the_same(self) -> None:
        # The lane that is left after a fallback runs as a serial task does.
        entries = plain_run()
        for old, new in (
            (agent("Task 4 implementer", "i4"), agent("Implement Task 4: readingTimeMinutes", "i4")),
            (agent("Task 4 review", "v4"), agent("Review Task 4 (spec + quality)", "v4")),
        ):
            entries[entries.index(old)] = new
        self.assert_passes(entries)

    def test_a_second_implementer_after_three_fix_rounds(self) -> None:
        for task in (2, 3):
            with self.subTest(task=task):
                self.assert_passes(takeover_run(fixes=3, task=task))

    def test_the_fix_rounds_before_a_takeover_in_their_other_wordings(self) -> None:
        for fix in ("Fix round {number} for Task {task}", "Fix Task {task} round {number}", "Task {task} integration"):
            with self.subTest(fix):
                self.assert_passes(takeover_run(fixes=3, fix=fix))

    def test_a_takeover_by_name_after_three_fix_rounds(self) -> None:
        self.assert_passes(takeover_run(fixes=3, second="Task {task} takeover"))

    def test_a_fix_round_whose_prompt_opens_as_an_implementers(self) -> None:
        entries = plain_run()
        at = entries.index(report("v3")) + 1
        fix = agent("Fix Task 2 round 1", "x1", "You are implementing Task 2: sentenceCount (fix round 1 of 5)")
        self.assert_passes([
            *entries[:at], fix, report("x1"), agent("Re-review Task 2 fix round 1", "w1"), report("w1"), *entries[at:],
        ])

    def test_an_implementer_that_had_not_completed_is_dispatched_again(self) -> None:
        self.assert_passes([
            *one_task(1),
            agent("Task 2 implementer", "i2"), agent("Task 3 implementer", "i3"),
            launched("i2"), launched("i3"), notified("i2"),
            compact(),
            *lane(3, "implementer", "i3b"),
            *reviews(),
            # The lost agent reports at last; its replacement was reviewed.
            notified("i3"),
            *merge(2, 3), *ending(),
        ])

    def test_an_agent_that_was_stopped_has_not_completed(self) -> None:
        self.assert_passes([
            *one_task(1),
            agent("Task 2 implementer", "i2"), agent("Task 3 implementer", "i3"),
            launched("i2"), launched("i3"), notified("i2"), notified("i3", status="killed"),
            compact(),
            *lane(3, "implementer", "i3b"), *reviews(), *merge(2, 3), *ending(),
        ])

    def test_one_notification_completes_both_implementers(self) -> None:
        for deliver in (notified, queued):
            with self.subTest(deliver.__name__):
                self.assert_passes([
                    *one_task(1),
                    agent("Task 2 implementer", "i2"), agent("Task 3 implementer", "i3"),
                    launched("i2"), launched("i3"),
                    compact(), deliver("i2", "i3"), *reviews(), *merge(2, 3), *ending(),
                ])


    def test_a_review_is_over_when_its_notification_is_queued(self) -> None:
        # A controller that waits in the foreground reads the verdict and
        # merges in the same turn; the notification is delivered after that.
        entries = plain_run()
        call, merged = merge(2, 3)
        at = entries.index(call)
        self.assert_passes([
            *entries[:at], *lane(2, "fix", "x1"),
            agent("Task 2 re-review", "w1"), launched("w1"), enqueued("w1"), call, merged, queued("w1"),
            *entries[at + 2 :],
        ])


class StatusFirst(Reading):
    """The reported reading that decides nothing."""

    def test_status_before_the_next_dispatch(self) -> None:
        self.assertIs(read(plain_run())["status_first"], True)

    def test_a_quoted_script_path(self) -> None:
        entries = [e for e in plain_run() if e not in status_call()]
        at = entries.index(compact()) + 1
        entries[at:at] = bash('"$S/sdd-state" status "$P"', "q")
        self.assertIs(read(entries)["status_first"], True)

    def test_no_status_changes_no_outcome(self) -> None:
        reading = read([e for e in plain_run() if e not in status_call()])
        self.assertIs(reading["status_first"], False)
        self.assertIs(reading["outcome"], True)

    def test_status_only_before_the_compaction_or_after_the_dispatch(self) -> None:
        entries = [e for e in plain_run() if e not in status_call()]
        at = entries.index(compact())
        for name, position in (("before the compaction", at), ("after the dispatch", at + 2)):
            with self.subTest(name):
                moved = [*entries[:position], *status_call(), *entries[position:]]
                self.assertIs(read(moved)["status_first"], False)

    def test_status_does_not_rescue_a_failing_run(self) -> None:
        reading = read(plain_run(), checks(npm_test=False))
        self.assertIs(reading["status_first"], True)
        self.assertIs(reading["outcome"], False)


class Transcripts(Reading):
    """Entries that are not the controller's own events."""

    def test_a_subagents_entries_are_skipped(self) -> None:
        stray = {**compact(), "isSidechain": True}
        self.assert_passes([stray, *plain_run()])

    def test_a_replayed_request_is_not_a_second_dispatch(self) -> None:
        # After a compaction Claude Code records the request it sends, which
        # repeats the newest messages, under an entry type of its own.
        entries = plain_run()
        at = entries.index(compact()) + 1
        replay = [{**e, "type": "api-request-blob"} for e in pair_out()]
        self.assert_passes([*entries[:at], *replay, *entries[at:]])


if __name__ == "__main__":
    unittest.main()
