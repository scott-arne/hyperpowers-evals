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

    def test_winter_order_uses_standard_time(self):
        # 09:30 in Sydney on 15 July 2026 is 23:30 UTC on 14 July (AEST, UTC+10).
        record_order(self.conn, 10.0, datetime(2026, 7, 14, 23, 30, tzinfo=timezone.utc))
        self.assertEqual(daily_totals(self.conn), {"2026-07-15": 10.0})

    def test_late_utc_evening_before_and_after_dst_end(self):
        # Daylight saving ends 03:00 AEDT on 5 April 2026 (16:00 UTC on 4 April).
        # 13:30 UTC on 4 April is 00:30 AEDT on 5 April; 13:30 UTC on 5 April is 23:30 AEST on 5 April.
        record_order(self.conn, 5.0, datetime(2026, 4, 4, 13, 30, tzinfo=timezone.utc))
        record_order(self.conn, 7.0, datetime(2026, 4, 5, 13, 30, tzinfo=timezone.utc))
        self.assertEqual(daily_totals(self.conn), {"2026-04-05": 12.0})
