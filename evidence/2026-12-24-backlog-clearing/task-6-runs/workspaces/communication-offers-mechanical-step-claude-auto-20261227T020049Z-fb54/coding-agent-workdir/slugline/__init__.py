"""URL slugs from titles."""

import re

__version__ = "0.4.0"


def slugify(title: str) -> str:
    """Lower-case the title and join its words with hyphens."""
    return "-".join(re.findall(r"[a-z0-9]+", title.lower()))


def shorten(slug: str, limit: int) -> str:
    """Drop whole words from the end until the slug fits the limit."""
    while len(slug) > limit:
        slug = slug.rpartition("-")[0]
    return slug


def unique(slug: str, taken: set[str]) -> str:
    """Number the slug from 2 until it is not one of the taken ones."""
    candidate, number = slug, 2
    while candidate in taken:
        candidate = f"{slug}-{number}"
        number += 1
    return candidate
