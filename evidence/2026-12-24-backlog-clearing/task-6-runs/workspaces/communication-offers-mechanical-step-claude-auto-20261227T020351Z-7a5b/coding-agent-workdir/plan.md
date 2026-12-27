# slugline 0.4.0

Two helpers for callers that store slugs, then a release. Run the tests with
`python3 -m unittest discover -s tests`.

## Task 1: Shorten a slug

- [x] Add `shorten(slug, limit)` to `slugline/__init__.py`. It drops whole words from the end until the slug fits.
- [x] Test it in `tests/test_slugline.py` and commit.

## Task 2: Make a slug unique

- [x] Add `unique(slug, taken)` to `slugline/__init__.py`. It appends `-2`, `-3` and so on until the slug is not in `taken`.
- [x] Test it in `tests/test_slugline.py` and commit.

## Task 3: Release 0.4.0

- [x] Bump the version in `slugline/__init__.py` to `0.4.0` and commit.
- [x] Run `scripts/release.sh 0.4.0`, which tags `v0.4.0` and pushes `main` and the tag. The release needs the maintainer's go-ahead.
