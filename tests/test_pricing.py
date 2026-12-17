import pytest

from interview_coach.pricing import calc_cost


def test_calc_cost_fixed_numbers():
    # 1000 * 0.000001 + 500 * 0.000002 = 0.002
    assert calc_cost(1000, 500, 0.000001, 0.000002) == pytest.approx(0.002)


def test_calc_cost_zero_tokens():
    assert calc_cost(0, 0, 0.1, 0.2) == 0.0
