"""Tests for when to send an alert (SPEC.md, W6)."""

from app.alerts import LastAlert, needs_alert
from app.forecast import make_forecast
from tests.histories import DEMO_SUMP, SMALL_SUMP, after, arrived, booked, finished, level, steady_history, tap


def history(feet, *later):
    return steady_history(DEMO_SUMP, DEMO_SUMP.litres(feet), 12_000, delay=30) + list(later)


def alert_at(hours, events, last=None, sump=DEMO_SUMP):
    events = [event for event in events if event.time <= after(hours)]
    return needs_alert(make_forecast(events, sump, after(hours)), events, last, sump)


def test_w6_an_alert_from_3_hours_before_the_book_by_time():
    # At 6 feet the book-by time is 28.5 hours away
    assert not alert_at(25.4, history(6))
    assert alert_at(25.5, history(6))


def test_w6_only_one_alert():
    last = LastAlert(after(26), litres=27_000)
    assert not alert_at(27, history(6), last)
    assert not alert_at(40, history(6), last)


def test_w6_a_lower_level_does_not_bring_the_next_alert():
    last = LastAlert(after(26), litres=27_000)
    assert not alert_at(31, history(6, level(30, 3)), last)


def test_w6_the_next_alert_comes_after_a_higher_level():
    last = LastAlert(after(26), litres=27_000)
    events = history(6, arrived(30, 10_000), level(31, 5))
    assert not alert_at(32, events, last)  # enough water for now
    assert alert_at(45, events, last)


def test_w6_the_next_alert_comes_after_a_booking():
    last = LastAlert(after(26), litres=27_000)
    events = history(6, booked(27), arrived(36, 5_000))
    assert not alert_at(28, events, last)  # the tanker is on its way
    assert alert_at(38, events, last)


def test_no_alert_while_a_tanker_is_booked():
    assert not alert_at(30, history(6, booked(10)))


def test_water_finished_is_an_alert_too():
    assert alert_at(2, history(6, finished(1)))
    assert alert_at(2, [finished(1)], sump=SMALL_SUMP)  # also without enough data for a forecast


def test_no_alert_when_the_level_is_unknown_or_there_is_not_enough_data():
    assert not alert_at(30, history(6, tap(29)))
    assert not alert_at(49, history(6))
    assert not alert_at(1, [level(0, 1)], sump=SMALL_SUMP)
