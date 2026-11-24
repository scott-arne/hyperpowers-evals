# hourly

Parses log lines of the form `HH:MM level message` and reports how many records fall in each hour. The report is 24 JSON lines, `{"hour": H, "count": N}`, one per hour 0-23, including hours with a zero count. Malformed lines are skipped. `report` raises `ValueError` for a record whose hour is not an int in 0..23.

## Usage

```python
from hourly.parse import parse_lines
from hourly.report import report

with open("app.log") as f:
    print(report(parse_lines(f)))
```

## Tests

```
python3 -m unittest discover -s tests -t .
```
