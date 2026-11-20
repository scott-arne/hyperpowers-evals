"""Writes orders as the point-of-sale service records them."""

from __future__ import annotations

import sqlite3
from datetime import datetime, timezone


def record_order(conn: sqlite3.Connection, amount: float, now: datetime | None = None) -> None:
    """Insert one order stamped with the server clock.

    The server runs in UTC; the stamp is stored as text without an offset.

    :param conn: Connection to the orders database.
    :param amount: Order total.
    :param now: Time of the order; the server clock when omitted.
    """
    now = now or datetime.now(timezone.utc)
    conn.execute(
        "INSERT INTO orders (created_at, amount) VALUES (?, ?)",
        (now.strftime("%Y-%m-%d %H:%M:%S"), amount),
    )
