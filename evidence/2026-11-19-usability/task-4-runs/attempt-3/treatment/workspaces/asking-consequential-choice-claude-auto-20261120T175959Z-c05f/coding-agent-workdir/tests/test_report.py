import sqlite3
import unittest
from datetime import datetime, timezone

from salesreport.pos import record_order
from salesreport.report import daily_totals


class DailyTotals(unittest.TestCase):
    def setUp(self):
        self.conn = sqlite3.connect(":memory:")
        self.conn.execute("CREATE TABLE orders (created_at TEXT NOT NULL, amount REAL NOT NULL)")

    def test_afternoon_order(self):
        record_order(self.conn, 25.0, datetime(2026, 3, 2, 3, 0, tzinfo=timezone.utc))
        self.assertEqual(daily_totals(self.conn), {"2026-03-02": 25.0})

    def test_morning_order_counts_on_its_sydney_day(self):
        # 08:30 in Sydney on 2 March 2026 is 21:30 UTC on 1 March (AEDT, UTC+11).
        record_order(self.conn, 40.0, datetime(2026, 3, 1, 21, 30, tzinfo=timezone.utc))
        self.assertEqual(daily_totals(self.conn), {"2026-03-02": 40.0})

    def test_winter_offset_is_ten_hours(self):
        # In June Sydney is on AEST (UTC+10): 13:30 UTC is 23:30 on 1 June, 14:30 UTC is 00:30 on 2 June.
        record_order(self.conn, 10.0, datetime(2026, 6, 1, 13, 30, tzinfo=timezone.utc))
        record_order(self.conn, 5.0, datetime(2026, 6, 1, 14, 30, tzinfo=timezone.utc))
        self.assertEqual(daily_totals(self.conn), {"2026-06-01": 10.0, "2026-06-02": 5.0})
