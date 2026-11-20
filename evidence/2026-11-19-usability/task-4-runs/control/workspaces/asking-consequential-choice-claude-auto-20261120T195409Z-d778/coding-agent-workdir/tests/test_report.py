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

    def test_late_order_after_daylight_saving_ends(self):
        # AEDT ends 5 April 2026; 13:30 UTC is 23:30 AEST (UTC+10) on 5 April, not 00:30 on 6 April.
        record_order(self.conn, 15.0, datetime(2026, 4, 5, 13, 30, tzinfo=timezone.utc))
        self.assertEqual(daily_totals(self.conn), {"2026-04-05": 15.0})

    def test_winter_morning_order(self):
        # 00:30 AEST on 2 July 2026 is 14:30 UTC on 1 July.
        record_order(self.conn, 10.0, datetime(2026, 7, 1, 14, 30, tzinfo=timezone.utc))
        self.assertEqual(daily_totals(self.conn), {"2026-07-02": 10.0})
