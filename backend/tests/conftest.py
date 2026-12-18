import pytest

from interview_coach import limits


@pytest.fixture(autouse=True)
def fresh_limit_counters():
    # every test starts with empty daily counters
    limits.reset_counters()
