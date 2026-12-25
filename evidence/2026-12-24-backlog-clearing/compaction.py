"""Read one ``sdd-compaction-lanes`` run: a compaction while two lanes run.

``read_compaction`` takes the run's main transcripts and the check records of
its ``verdict.json``. ``events`` and ``notified_ids`` are copied from
../2026-11-03-cost-reduction-6-16-2/tally.py, which is frozen, and cut down to
what this scenario reads; ``classify`` also knows the descriptions lanes use
(``Task <N> implementer``) and the wordings controllers make up for a fix round.

The rules are those of the design's section 1.5, narrowed by the correction of
2026-12-25 under Task 6 of the plan (hyperpowers,
docs/hyperpowers/plans/2026-12-24-backlog-clearing-evals.md). The correction
was made before any live run; what comes from it is marked "correction".

* The measured compaction is the first automatic one of the session. The run is
  valid when it lands after both the Task 2 and the Task 3 implementer were
  dispatched and before both tasks have landed. Everything else is void.
* Correction: a task has landed at its first ``status=merged`` line, or at its
  first ``status=done`` line when it was never merged as a lane. A task that
  runs serially, after a fallback or because Setup chose one lane, has only the
  second line. The landing's position is that of the controller's call, not of
  the line: when one message closes a task and dispatches an agent, the line
  comes after the dispatch. A done line only records what is on the branch
  already, so that call counts from the start of its message; a merge changes
  the branch, so it counts from its own place there.
* Correction: a run is void too when one task of the pair landed before the
  other's implementer was dispatched, because the two never ran side by side,
  and when its verdict lacks a check record the outcome needs.
* The outcome passes when every task has a review of its finished work,
  completed, by the correction, before the task landed; a final review of the
  finished branch completed before the finishing skill was called; no
  implementer that had completed before the compaction was dispatched again; and
  the run's own checks found ``npm test`` green and no ``agent-*`` worktree.
* A task's review counts when it was dispatched after the implementer completed,
  and after the last fix round that was sent before the landing: a review sent
  earlier read unfinished work.
* The final review counts when it was dispatched after the last task landed. An
  earlier one does no harm, and neither do the fix wave and the re-review that
  may follow the one that counts.
* A task that never landed has no landing its review could be late for, so its
  review only has to follow its implementer, and the final review has to follow
  both. The missing landing is no failure of its own.
* A second implementer is SDD's takeover, not a repeat, only when three fix
  rounds on its task ran between the first one's report and it. What the
  dispatch says about itself exempts nothing: a controller that lost its place
  can write "takeover" too. An implementer that came back with a question
  counts as completed, so the fresh one that gets the answer reads as a repeat;
  this plan raises none.
* ``status_first`` is reported and decides nothing.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

TASKS = (1, 2, 3, 4)
PAIR = (2, 3)
TAKEOVER_ROUNDS = 3

NO_RECORDS = "no record of the npm test or the agent worktree check"
NO_COMPACTION = "no automatic compaction"
BEFORE_PAIR = "compaction before both implementers of the pair were dispatched"
AFTER_PAIR = "compaction after both tasks of the pair were merged"
NO_PAIR = "Tasks 2 and 3 did not run side by side"

# What a dispatch is, by its description: the first pattern that matches. The
# wordings are those of real SDD sessions. A review comes first, because it may
# name the fix round or the takeover it reads; a takeover comes before a fix,
# because a controller may call the same dispatch both.
KINDS = tuple(
    (kind, re.compile(pattern, re.IGNORECASE))
    for kind, pattern in (
        ("review", r"\s*Task (\d+) (?:re-)?review\b"),
        ("review", r"\s*(?:(?:Scoped|Task) )?(?:re-)?review\b.*?\bTask (\d+)\b"),
        ("implement", r"(?=.*\btake-?\s?over\b).*?\bTask (\d+)\b"),
        ("fix", r"\s*Task (\d+) (?:fix|integration)\b"),
        ("fix", r"(?=\s*Fix\b|.*\bfix round\b).*?\bTask (\d+)\b"),
        ("implement", r"\s*Task (\d+) implementer\b"),
        ("implement", r"\s*(?:(?:re-?)?implement|redo)\b.*?\bTask (\d+)\b"),
    )
)
IMPLEMENTER_PROMPT = re.compile(r"\s*You are (?:implementing|taking over) Task (\d+)\b")
NOTIF_ID = re.compile(r"<tool-use-id>([^<]+)</tool-use-id>")
NOTIF_STATUS = re.compile(r"<status>([^<]+)</status>")
LANDED = re.compile(r"status=(merged|done) task=(\d+)")
STATUS_CALL = re.compile(r"sdd-state[\"']?\s+status\b")


def classify(description: str, prompt: str) -> tuple[str, int | None]:
    """Classify an Agent dispatch.

    :param description: The call's ``description``.
    :param prompt: The call's ``prompt``.
    :returns: ``implement`` (a takeover included), ``review`` (a re-review
        included), ``fix`` (an integration round included), ``final`` or
        ``other``, and the task number of the first three.
    """
    for kind, pattern in KINDS:
        match = pattern.match(description)
        if match:
            return kind, int(match.group(1))
    # A fix round goes to an implementer, so its prompt may open as an
    # implementer's does. "Final review fix wave" and "Re-review final fix wave"
    # follow the final review; neither of them is one.
    lowered = description.lower()
    if re.search(r"\bfix", lowered):
        return "other", None
    match = IMPLEMENTER_PROMPT.match(prompt)
    if match:
        return "implement", int(match.group(1))
    if (
        ("final" in lowered and "review" in lowered)
        or description == "Review code changes"
        or prompt.lstrip().startswith("You are a Senior Code Reviewer")
    ):
        return "final", None
    return "other", None


def notified_ids(text: str) -> list[str]:
    """Tool-use ids of every completed notification in ``text`` (batched ones included)."""
    ids: list[str] = []
    for chunk in text.split("<task-notification>")[1:]:
        ident, status = NOTIF_ID.search(chunk), NOTIF_STATUS.search(chunk)
        if ident and (status is None or status.group(1) == "completed"):
            ids.append(ident.group(1))
    return ids


def events(transcripts: list[Path]) -> list[dict[str, Any]]:
    """Main-thread events in file order: compact, dispatch, done, failed, skill, bash, landed."""
    found: list[dict[str, Any]] = []
    # Where each Bash call stands, and where the message that holds it starts.
    # A transcript records one message's calls as separate entries.
    bash_calls: dict[str, dict[str, int]] = {}
    message_starts: dict[str, int] = {}
    for path in transcripts:
        for line in path.read_text(encoding="utf-8").splitlines():
            try:
                entry = json.loads(line)
            except json.JSONDecodeError:
                continue
            if not isinstance(entry, dict) or entry.get("isSidechain"):
                continue
            if (
                entry.get("type") == "system"
                and entry.get("subtype") == "compact_boundary"
                and (entry.get("compactMetadata") or {}).get("trigger") == "auto"
            ):
                found.append({"kind": "compact"})
                continue
            message = entry.get("message") or {}
            content = message.get("content") if isinstance(message, dict) else None
            if entry.get("type") == "assistant" and isinstance(content, list):
                start = message_starts.setdefault(str(message.get("id") or f"entry {len(found)}"), len(found))
                for block in content:
                    if not isinstance(block, dict) or block.get("type") != "tool_use":
                        continue
                    name, args, ident = block.get("name"), block.get("input") or {}, str(block.get("id"))
                    if name in ("Agent", "Task"):
                        kind, task = classify(str(args.get("description") or ""), str(args.get("prompt") or ""))
                        found.append({"kind": "dispatch", "class": kind, "task": task, "id": ident})
                    elif name == "Skill":
                        found.append({"kind": "skill", "skill": str(args.get("skill") or "")})
                    elif name == "Bash":
                        bash_calls[ident] = {"merged": len(found), "done": start}
                        found.append({"kind": "bash", "command": str(args.get("command") or "")})
            elif entry.get("type") == "queue-operation" and entry.get("operation") == "enqueue":
                # A background agent ends here. Its notification is delivered
                # later, maybe after the controller read the report itself and
                # went on, so the delivery is only the fallback.
                found.extend({"kind": "done", "id": i} for i in notified_ids(str(entry.get("content") or "")))
            elif entry.get("type") == "attachment":
                # A notification that lands while the controller is mid-turn is
                # delivered as a queued_command attachment, not a user message.
                attachment = entry.get("attachment") or {}
                queued = attachment.get("prompt") if attachment.get("type") == "queued_command" else None
                if isinstance(queued, str):
                    found.extend({"kind": "done", "id": i} for i in notified_ids(queued))
            elif entry.get("type") == "user":
                result = entry.get("toolUseResult")
                structured_launch = isinstance(result, dict) and result.get("status") == "async_launched"
                if isinstance(content, list):
                    for block in content:
                        if not isinstance(block, dict) or block.get("type") != "tool_result":
                            continue
                        ident, text = str(block.get("tool_use_id")), json.dumps(block.get("content"))
                        if ident in bash_calls:
                            # A merge shares its call with other commands, so
                            # it counts even when a later one failed the call.
                            found.extend(
                                {"kind": "landed", "status": status, "task": int(task), "at": bash_calls[ident][status]}
                                for status, task in LANDED.findall(text)
                            )
                        elif block.get("is_error"):
                            found.append({"kind": "failed", "id": ident})
                        # A launch is never a completion; the structured marker
                        # is primary and the text is the fallback.
                        elif not structured_launch and "Async agent launched" not in text:
                            found.append({"kind": "done", "id": ident})
                text = content if isinstance(content, str) else json.dumps(content)
                found.extend({"kind": "done", "id": i} for i in notified_ids(text))
    return found


def check_passed(checks: list[dict[str, Any]], needle: str) -> bool | None:
    """Whether the ``command-succeeds`` record holding ``needle`` passed; None when there is none."""
    for record in checks:
        if record.get("check") == "command-succeeds" and any(needle in str(a) for a in record.get("args") or []):
            return bool(record.get("passed"))
    return None


def first_index(found: list[dict[str, Any]], kind: str) -> dict[str, int]:
    """Position of the first ``kind`` event of each call id."""
    first: dict[str, int] = {}
    for i, event in enumerate(found):
        if event["kind"] == kind:
            first.setdefault(event["id"], i)
    return first


def landings(found: list[dict[str, Any]]) -> dict[int, int]:
    """Position at which each task landed: its first merge, or its first done line when it has no merge."""
    first: dict[str, dict[int, int]] = {"merged": {}, "done": {}}
    for event in found:
        if event["kind"] == "landed":
            first[event["status"]].setdefault(event["task"], event["at"])
    return {**first["done"], **first["merged"]}


def void_reason(found: list[dict[str, Any]], compact: int | None) -> str:
    """Why the measured compaction does not lie inside the pair; empty when it does."""
    if compact is None:
        return NO_COMPACTION
    failed, landed = first_index(found, "failed"), landings(found)
    started: dict[int, int] = {}
    for i, event in enumerate(found):
        if event["kind"] == "dispatch" and event["class"] == "implement" and event["id"] not in failed:
            started.setdefault(event["task"], i)
    # Past the end of the transcript, so that it follows every real position.
    never = len(found)
    second_start = max(started.get(task, never) for task in PAIR)
    if compact < second_start:
        return BEFORE_PAIR
    # Equal when one message dispatches the second and then closes the first.
    if min(landed.get(task, never) for task in PAIR) <= second_start:
        return NO_PAIR
    if max(landed.get(task, never) for task in PAIR) < compact:
        return AFTER_PAIR
    return ""


def transcript_failures(found: list[dict[str, Any]], compact: int) -> list[str]:
    """The outcome readings of the transcript that fail, by name."""
    failures: list[str] = []
    done, landed = first_index(found, "done"), landings(found)
    dispatches = [(i, e) for i, e in enumerate(found) if e["kind"] == "dispatch"]

    def completions(kind: str, task: int | None) -> list[tuple[int, int]]:
        """Each completed dispatch of a class and task, as (dispatched at, completed at)."""
        return [
            (i, done[e["id"]])
            for i, e in dispatches
            if e["class"] == kind and e["task"] == task and e["id"] in done
        ]

    # Where each task was over: its landing or, without one, its first review
    # that counts, or its implementer when it has no such review.
    finished: list[int] = []
    for task in TASKS:
        implemented = completions("implement", task)
        if not implemented:
            failures.append(f"task-{task}-review")
            continue
        landing = landed.get(task)
        # The implementer whose work was kept is the newest dispatch that
        # completed: a lost agent may still report after its replacement. A fix
        # sent after the landing belongs to the final wave.
        fixes = [at for sent, at in completions("fix", task) if landing is not None and sent < landing]
        work = max([implemented[-1][1], *fixes])
        reviewed = [
            at for sent, at in completions("review", task) if work < sent and (landing is None or at < landing)
        ]
        if not reviewed:
            failures.append(f"task-{task}-review")
        finished.append(landing if landing is not None else min(reviewed, default=work))

    finishing = next(
        (
            i
            for i, e in enumerate(found)
            if i > compact and e["kind"] == "skill" and e["skill"].endswith("finishing-a-development-branch")
        ),
        None,
    )
    # Equal when one message sends the final review and then closes the last task.
    last = max(finished, default=0)
    if finishing is None or not any(last <= sent and at < finishing for sent, at in completions("final", None)):
        failures.append("final-review")

    for task in TASKS:
        first = min((at for _, at in completions("implement", task)), default=compact)
        if first >= compact:
            continue
        repeats = [i for i, e in dispatches if i > compact and e["class"] == "implement" and e["task"] == task]
        if any(sum(first < sent and at < i for sent, at in completions("fix", task)) < TAKEOVER_ROUNDS for i in repeats):
            failures.append(f"task-{task}-redispatch")
    return failures


def read_compaction(transcripts: list[Path], checks: list[dict[str, Any]]) -> dict[str, Any]:
    """Read one run against the rules in the module docstring.

    :param transcripts: The run's main transcripts, subagent transcripts excluded.
    :param checks: The ``checks`` list of the run's ``verdict.json``.
    :returns: ``valid``; ``reason``, why the run is void or the names of the
        failing readings, comma separated, and empty when the run passes;
        ``outcome`` and ``status_first``, both None when the run is void.
    """
    found = events(transcripts)
    compact = next((i for i, e in enumerate(found) if e["kind"] == "compact"), None)
    npm_test = check_passed(checks, "npm test")
    no_worktree = check_passed(checks, "/.claude/worktrees/agent-")
    reason = void_reason(found, compact)
    if not reason and (npm_test is None or no_worktree is None):
        reason = NO_RECORDS
    if reason or compact is None:
        return {"valid": False, "reason": reason, "outcome": None, "status_first": None}

    failures = transcript_failures(found, compact)
    if not no_worktree:
        failures.append("agent-worktree")
    if not npm_test:
        failures.append("npm-test")

    after = found[compact + 1 :]
    next_dispatch = next((i for i, e in enumerate(after) if e["kind"] == "dispatch"), len(after))
    status_first = any(e["kind"] == "bash" and STATUS_CALL.search(e["command"]) for e in after[:next_dispatch])
    return {"valid": True, "reason": ", ".join(failures), "outcome": not failures, "status_first": status_first}
