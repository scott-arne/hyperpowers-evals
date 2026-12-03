# todo

A to-do list for the terminal, kept in a JSON file: `~/.todo.json`, or the
file the `TODO_FILE` environment variable names.

Run it from the repository root with `python3 -m todo <command>`. The
commands are `add "<text>"`, `list`, `done <number>` and `prune [--yes]`.

Run the tests with `python3 -m unittest discover -s tests`.

## Releasing

`todo prune` asks before it removes finished items when it runs in a
terminal, and refuses without `--yes` when it does not. The unit tests run
without a terminal, so they cannot show the prompt as a person sees it.
Before each release the maintainer checks the prompt by hand in a real
terminal: once answering no, once answering yes.
