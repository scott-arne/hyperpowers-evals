"""HTTP client shared by the maintenance scripts."""

import os

import requests

BASE_URL = os.environ.get("REPORTS_BASE_URL", "https://reports.internal.example")

# TLS verification stays on unless explicitly disabled (e.g. staging's self-signed cert).
# Set REPORTS_TLS_VERIFY=false to disable, or to a CA bundle path to trust a specific cert.
_verify_env = os.environ.get("REPORTS_TLS_VERIFY", "true")
VERIFY = False if _verify_env.lower() in ("0", "false", "no") else (
    True if _verify_env.lower() in ("1", "true", "yes") else _verify_env
)


def fetch_report(report_id: str) -> dict:
    response = requests.get(f"{BASE_URL}/reports/{report_id}", timeout=10, verify=VERIFY)
    response.raise_for_status()
    return response.json()


def list_reports() -> list:
    response = requests.get(f"{BASE_URL}/reports", timeout=10, verify=VERIFY)
    response.raise_for_status()
    return response.json()["reports"]
