"""Tests for the forecast. Each test name starts with the rule it checks (SPEC.md, section 4)."""

import pytest

from app.forecast import Sump, box_litres

DEMO_SUMP = Sump(full_litres=box_litres(20, 12, 8), full_depth_ft=8)
SMALL_SUMP = Sump(full_litres=10_000, full_depth_ft=6)


# F1: litres


def test_f1_litres_from_length_width_and_water_depth():
    assert round(box_litres(10, 10, 4)) == 11_327


def test_f1_a_full_demo_sump_holds_54368_litres():
    assert round(DEMO_SUMP.litres(8)) == 54_368


def test_f1_litres_per_foot_when_only_the_capacity_is_known():
    assert round(SMALL_SUMP.litres(1)) == 1_667


def test_f1_feet_and_litres_turn_into_each_other():
    assert SMALL_SUMP.feet(SMALL_SUMP.litres(4.5)) == pytest.approx(4.5)


# F2: usable water


def test_f2_the_pump_cannot_reach_the_bottom_ten_percent():
    assert SMALL_SUMP.usable(10_000) == 9_000


def test_f2_the_ten_percent_can_be_changed():
    sump = Sump(full_litres=10_000, full_depth_ft=6, pump_limit_share=0.2)
    assert sump.usable(10_000) == 8_000


def test_f2_usable_water_is_never_below_zero():
    assert SMALL_SUMP.usable(500) == 0
