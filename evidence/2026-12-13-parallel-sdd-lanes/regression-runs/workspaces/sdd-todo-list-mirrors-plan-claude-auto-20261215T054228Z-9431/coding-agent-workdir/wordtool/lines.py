def count_lines(text: str) -> int:
    lines = text.split('\n')
    return sum(1 for line in lines if line.strip())
