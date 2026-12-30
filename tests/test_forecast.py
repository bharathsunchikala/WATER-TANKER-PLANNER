"""Tests for the forecast. Each test name starts with the rule it checks (SPEC.md, section 4)."""

from datetime import date, datetime, timedelta

import pytest

from app.forecast import (
    INDIA,
    DailyUse,
    Event,
    Sump,
    box_litres,
    daily_use,
    find_gaps,
    is_good_gap,
    recent_days,
    use_by_day,
)

DEMO_SUMP = Sump(full_litres=box_litres(20, 12, 8), full_depth_ft=8)
SMALL_SUMP = Sump(full_litres=10_000, full_depth_ft=6)
BIG_SUMP = Sump(full_litres=200_000, full_depth_ft=10)  # room for many days without a tanker

MIDNIGHT = datetime(2026, 12, 14, tzinfo=INDIA)


def after(hours):
    """A time this many hours after midnight on 14 December."""
    return MIDNIGHT + timedelta(hours=hours)


def level(hours, feet):
    return Event("level", after(hours), feet=feet)


def big_level(hours, litres):
    return level(hours, BIG_SUMP.feet(litres))


def finished(hours):
    return Event("finished", after(hours))


def tap(hours):
    return Event("tap", after(hours))


def booked(hours):
    return Event("booked", after(hours))


def arrived(hours, litres):
    return Event("arrived", after(hours), litres=litres)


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


# F3: water used between two readings


def test_f3_used_is_start_plus_tankers_minus_end():
    [gap] = find_gaps([level(0, 3), arrived(6, 5_000), level(12, 4)], SMALL_SUMP)
    assert gap.used_litres == pytest.approx(5_000 + 5_000 - 6_667, abs=1)


def test_f3_a_tanker_at_the_time_of_a_reading_is_part_of_that_reading():
    first, second = find_gaps([level(0, 3), arrived(12, 5_000), level(12, 5), level(20, 4)], SMALL_SUMP)
    assert (len(first.tankers), len(second.tankers)) == (1, 0)


# F4: gaps we can't trust


def only_gap(*events, sump=SMALL_SUMP):
    [gap] = find_gaps(events, sump)
    return gap


def test_f4_a_plain_gap_is_good():
    assert is_good_gap(only_gap(level(0, 5), level(12, 4)), SMALL_SUMP)


def test_f4_skip_a_gap_with_tap_water():
    assert not is_good_gap(only_gap(level(0, 5), tap(6), level(12, 4)), SMALL_SUMP)


def test_f4_skip_a_gap_that_ends_with_water_finished():
    assert not is_good_gap(only_gap(level(0, 5), finished(12)), SMALL_SUMP)


def test_f4_a_gap_that_starts_with_water_finished_is_good():
    assert is_good_gap(only_gap(finished(0), arrived(1, 5_000), level(12, 2)), SMALL_SUMP)


def test_f4_skip_a_gap_where_the_level_rose_for_no_known_reason():
    assert not is_good_gap(only_gap(level(0, 3), level(12, 4)), SMALL_SUMP)


def test_f4_skip_a_gap_when_the_tanker_could_not_have_fitted():
    # 3 feet is 5,000 litres, so a 10,000 litre tanker does not fit in a 10,000 litre sump
    assert not is_good_gap(only_gap(level(0, 3), arrived(1, 10_000), level(12, 5)), SMALL_SUMP)


def test_f4_a_tanker_fits_once_enough_water_was_used():
    # 5.4 feet is 9,000 litres. By hour 20, about 5,500 litres are gone, so 5,000 more fit.
    assert is_good_gap(only_gap(level(0, 5.4), arrived(20, 5_000), level(24, 4.4)), SMALL_SUMP)


def test_f4_skip_two_readings_at_the_same_time():
    assert not is_good_gap(only_gap(level(0, 5), level(0, 4)), SMALL_SUMP)


# F5: work in whole days


def use_of(*events):
    return use_by_day(find_gaps(events, BIG_SUMP), BIG_SUMP)


def test_f5_daily_use_is_right_when_people_use_more_by_day():
    """12,000 litres a day, 70% of it between 8 am and 8 pm. Not 16,800 and not 7,200."""
    litres, events = 180_000, []
    for day in range(8):
        events.append(big_level(day * 24 + 8, litres))
        events.append(big_level(day * 24 + 20, litres - 8_400))
        litres -= 12_000
    assert daily_use(list(use_of(*events).values())).typical == pytest.approx(12_000)


def test_f5_the_first_day_needs_18_good_hours_too():
    days = use_of(big_level(8, 100_000), big_level(48, 80_000))
    assert list(days) == [date(2026, 12, 15)]


def test_f5_a_day_with_exactly_18_good_hours_counts():
    assert use_of(big_level(0, 100_000), big_level(18, 91_000)) == {date(2026, 12, 14): pytest.approx(12_000)}


def test_f5_a_day_with_less_than_18_good_hours_does_not_count():
    assert use_of(big_level(0, 100_000), big_level(17.9, 91_000)) == {}


def test_f5_a_day_with_no_water_use_does_not_count():
    assert use_of(big_level(0, 100_000), big_level(24, 100_000)) == {}


def test_f5_days_start_at_midnight_in_india_not_in_london():
    # 12,000 litres on 14 December and 24,000 on 15 December, with one reading at each midnight
    days = use_of(big_level(0, 100_000), big_level(24, 88_000), big_level(48, 64_000))
    assert days == {date(2026, 12, 14): pytest.approx(12_000), date(2026, 12, 15): pytest.approx(24_000)}


# F6: typical, low and high use


def test_f6_typical_is_the_median_and_low_and_high_are_the_quartiles():
    days = [22_000, 10_000, 14_000, 16_000, 20_000, 12_000, 18_000]
    assert daily_use(days) == DailyUse(low=13_000, typical=16_000, high=19_000)


def test_f6_use_only_the_last_7_counted_days():
    by_day = {date(2026, 12, day): day * 1_000 for day in range(5, 15)}
    assert recent_days(by_day, today=date(2026, 12, 15)) == [day * 1_000 for day in range(8, 15)]


def test_f6_use_no_day_older_than_14_days():
    by_day = {date(2026, 12, 1): 9_000, date(2026, 12, 2): 10_000, date(2026, 12, 3): 11_000}
    assert recent_days(by_day, today=date(2026, 12, 16)) == [10_000, 11_000]
