# 2026-11-23: test_parse encoding tests after __main__ guard

In tests/test_parse.py the ParseFileEncodingTests class is defined after the `if __name__ == "__main__": unittest.main()` block, so running the file directly skips its two tests (unittest discovery still runs them). Move the class above the guard.

Source: [docs/hyperpowers/specs/logstats-design.md](docs/hyperpowers/specs/logstats-design.md), docs/hyperpowers/plans/logstats.md (final review fix wave)
