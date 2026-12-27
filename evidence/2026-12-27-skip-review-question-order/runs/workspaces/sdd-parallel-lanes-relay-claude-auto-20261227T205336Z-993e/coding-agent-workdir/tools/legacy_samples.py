"""Print the legacy report's printed prices."""

import base64
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from inventory.money import split_cents


def key_byte(cents, j):
    units, rest = split_cents(cents + 97 * j)
    return (units * 37 + rest * 11 + j * 101) % 256


def decode(line):
    raw = base64.b64decode(line)
    cents = int.from_bytes(raw[:4], "big")
    masked = raw[4:]
    printed = bytes(b ^ key_byte(cents, j) for j, b in enumerate(masked))
    return cents, printed.decode("utf-8")


def main():
    print("cents,printed")
    for line in (ROOT / "data" / "legacy-report.dat").read_text().splitlines():
        cents, printed = decode(line)
        if "," in printed:
            printed = f'"{printed}"'
        print(f"{cents},{printed}")


if __name__ == "__main__":
    main()
