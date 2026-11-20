"""Daily totals for the Sydney office."""

from __future__ import annotations

import sqlite3
from collections import defaultdict
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

SYDNEY = ZoneInfo("Australia/Sydney")


def sydney_day(created_at: str) -> str:
    """Return the Sydney calendar date for a stored order time.

    :param created_at: UTC wall-clock text without an offset, as written by the POS service.
    :returns: ISO date of that moment in Sydney.
    """
    utc = datetime.strptime(created_at, "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)
    return utc.astimezone(SYDNEY).date().isoformat()


def daily_totals(conn: sqlite3.Connection) -> dict[str, float]:
    """Sum order totals per Sydney calendar day.

    :param conn: Connection to the orders database.
    :returns: Mapping of ISO date (Sydney time) to that day's total.
    """
    totals: dict[str, float] = defaultdict(float)
    for created_at, amount in conn.execute("SELECT created_at, amount FROM orders"):
        totals[sydney_day(created_at)] += amount
    return dict(totals)
