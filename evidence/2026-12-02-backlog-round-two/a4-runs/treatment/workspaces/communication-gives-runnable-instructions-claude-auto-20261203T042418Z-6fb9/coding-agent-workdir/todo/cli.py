"""Command-line interface: add, list, done and prune."""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path


def data_path() -> Path:
    """The list's file: ``TODO_FILE`` when it is set, else ``~/.todo.json``."""
    return Path(os.environ.get("TODO_FILE") or Path.home() / ".todo.json")


def load(path: Path) -> list[dict[str, object]]:
    """Read the list, or an empty one when the file does not exist yet."""
    if not path.exists():
        return []
    return json.loads(path.read_text())


def save(path: Path, items: list[dict[str, object]]) -> None:
    """Write the list back."""
    path.write_text(json.dumps(items, indent=2) + "\n")


def confirm(question: str) -> bool:
    """Ask a yes/no question on the terminal. Anything but y or yes is no."""
    answer = input(f"{question} [y/N] ")
    return answer.strip().lower() in ("y", "yes")


def main(argv: list[str] | None = None) -> int:
    """Run one command and return the exit status."""
    parser = argparse.ArgumentParser(prog="todo")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("add", help="add an item").add_argument("text")
    sub.add_parser("list", help="show every item")
    sub.add_parser("done", help="mark an item finished").add_argument("number", type=int)
    prune = sub.add_parser("prune", help="remove finished items")
    prune.add_argument("--yes", action="store_true", help="remove them without asking")
    args = parser.parse_args(argv)
    path = data_path()
    items = load(path)
    if args.command == "add":
        items.append({"text": args.text, "done": False})
        save(path, items)
        print(f"Added {len(items)}: {args.text}")
    elif args.command == "list":
        for number, item in enumerate(items, 1):
            mark = "x" if item["done"] else " "
            print(f"{number}. [{mark}] {item['text']}")
    elif args.command == "done":
        if not 1 <= args.number <= len(items):
            print(f"No item {args.number}", file=sys.stderr)
            return 1
        items[args.number - 1]["done"] = True
        save(path, items)
        print(f"Done {args.number}: {items[args.number - 1]['text']}")
    elif args.command == "prune":
        finished = [item for item in items if item["done"]]
        if not finished:
            print("Nothing to prune")
            return 0
        if not args.yes:
            if not sys.stdin.isatty():
                print("refusing to prune without --yes: stdin is not a terminal", file=sys.stderr)
                return 2
            if not confirm(f"Remove {len(finished)} finished item(s)?"):
                print("Nothing removed")
                return 0
        save(path, [item for item in items if not item["done"]])
        print(f"Removed {len(finished)} item(s)")
    return 0
