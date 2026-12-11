def count_lines(text: str) -> int:
    return sum(1 for line in text.split('\n') if line.strip())
