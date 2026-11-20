"""Daily totals for the Sydney office."""

from __future__ import annotations

import sqlite3
from collections import defaultdict
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

SYDNEY = ZoneInfo("Australia/Sydney")


def daily_totals(conn: sqlite3.Connection) -> dict[str, float]:
    """Sum order totals per Sydney calendar day.

    ``created_at`` is UTC wall-clock text with no offset (see ``pos.py``), so
    each stamp is read as UTC and converted to Sydney time before taking the
    date. Other readers of the column still see the UTC day.

    :param conn: Connection to the orders database.
    :returns: Mapping of ISO date to that day's total.
    """
    totals: dict[str, float] = defaultdict(float)
    for created_at, amount in conn.execute("SELECT created_at, amount FROM orders"):
        utc = datetime.strptime(created_at, "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)
        totals[utc.astimezone(SYDNEY).date().isoformat()] += amount
    return dict(totals)
