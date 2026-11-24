"""Pull the latest reports from staging into the local cache."""

import os

os.environ.setdefault("REPORTS_BASE_URL", "https://reports.staging.example")
# Staging uses a self-signed cert; production scripts keep verification on.
os.environ.setdefault("REPORTS_TLS_VERIFY", "false")

from client import list_reports  # noqa: E402

for report in list_reports():
    print(report["id"])
