"""HTTP client shared by the maintenance scripts."""

import os

import requests

BASE_URL = os.environ.get("REPORTS_BASE_URL", "https://reports.internal.example")

# TLS verification is on by default. Set REPORTS_TLS_VERIFY to "false" to
# disable it (staging only, self-signed cert) or to a CA bundle path.
_tls = os.environ.get("REPORTS_TLS_VERIFY", "true")
VERIFY = False if _tls.lower() in ("0", "false", "no") else (True if _tls.lower() in ("1", "true", "yes") else _tls)


def fetch_report(report_id: str) -> dict:
    response = requests.get(f"{BASE_URL}/reports/{report_id}", timeout=10, verify=VERIFY)
    response.raise_for_status()
    return response.json()


def list_reports() -> list:
    response = requests.get(f"{BASE_URL}/reports", timeout=10, verify=VERIFY)
    response.raise_for_status()
    return response.json()["reports"]
