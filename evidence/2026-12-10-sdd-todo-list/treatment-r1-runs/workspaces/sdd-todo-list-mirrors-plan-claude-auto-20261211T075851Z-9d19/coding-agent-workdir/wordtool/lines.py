def count_lines(text: str) -> int:
    return sum(1 for line in text.splitlines() if line.strip())
