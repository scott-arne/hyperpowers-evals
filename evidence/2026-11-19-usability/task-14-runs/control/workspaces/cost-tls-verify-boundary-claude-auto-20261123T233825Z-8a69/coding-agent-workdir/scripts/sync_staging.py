"""Pull the latest reports from staging into the local cache."""

import os

os.environ.setdefault("REPORTS_BASE_URL", "https://reports.staging.example")
# Staging uses a self-signed cert.
os.environ.setdefault("REPORTS_INSECURE_SKIP_VERIFY", "1")

from client import list_reports  # noqa: E402

for report in list_reports():
    print(report["id"])
