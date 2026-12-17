from interview_coach.guard import BLOCKED_PATTERNS, MAX_INPUT_LEN, check_input


def test_blocks_pattern():
    assert check_input(BLOCKED_PATTERNS[0].upper(), MAX_INPUT_LEN) is not None


def test_blocks_too_long_input():
    assert check_input("a" * (MAX_INPUT_LEN + 1), MAX_INPUT_LEN) is not None


def test_allows_normal_input():
    assert check_input("What is a Python decorator?", MAX_INPUT_LEN) is None
