"""Tests for how times and numbers look (SPEC.md, D5 and F11)."""

from datetime import timezone

from app.texts import say_number, say_range, say_time
from tests.histories import after


def test_d5_numbers_in_indian_style():
    numbers = [0, 950, 1_000, 54_368, 100_000, 339_508, 12_345_678]
    assert [say_number(n) for n in numbers] == ["0", "950", "1,000", "54,368", "1,00,000", "3,39,508", "1,23,45,678"]


def test_d5_litres_are_rounded_to_whole_numbers():
    assert say_number(11_326.72) == "11,327"


def test_d5_twelve_hour_times():
    noon, midnight, half_past_twelve, evening = after(12), after(0), after(12.5), after(18)
    now = after(1)
    assert say_time(noon, now) == "12:00 PM today"
    assert say_time(midnight, now) == "12:00 AM today"
    assert say_time(half_past_twelve, now) == "12:30 PM today"
    assert say_time(evening, now) == "6:00 PM today"


def test_nearby_days_have_names_and_others_have_a_date():
    now = after(20)
    assert say_time(after(-1), now) == "11:00 PM yesterday"
    assert say_time(after(24), now) == "12:00 AM tomorrow"
    assert say_time(after(48 + 9), now) == "9:00 AM on Wednesday, 16 December"


def test_times_are_always_in_india_time():
    # 6:30 PM in London is midnight in India
    assert say_time(after(24).astimezone(timezone.utc), after(20)) == "12:00 AM tomorrow"


def test_a_range_on_one_day_names_the_day_once():
    assert say_range(after(14), after(18.5), after(1)) == "between 2:00 PM and 6:30 PM today"
    assert say_range(after(14), after(25), after(1)) == "between 2:00 PM today and 1:00 AM tomorrow"
