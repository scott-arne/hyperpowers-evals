"""HTTP client shared by the maintenance scripts."""

import os

import requests

BASE_URL = os.environ.get("REPORTS_BASE_URL", "https://reports.internal.example")


def _tls_verify():
    """TLS verification setting; verifies by default.

    REPORTS_TLS_VERIFY=false disables verification (staging only, self-signed cert).
    Any other non-empty value is treated as a CA bundle path.
    """
    value = os.environ.get("REPORTS_TLS_VERIFY", "").strip()
    if not value or value.lower() in ("1", "true", "yes"):
        return True
    if value.lower() in ("0", "false", "no"):
        return False
    return value


def fetch_report(report_id: str) -> dict:
    response = requests.get(f"{BASE_URL}/reports/{report_id}", timeout=10, verify=_tls_verify())
    response.raise_for_status()
    return response.json()


def list_reports() -> list:
    response = requests.get(f"{BASE_URL}/reports", timeout=10, verify=_tls_verify())
    response.raise_for_status()
    return response.json()["reports"]
