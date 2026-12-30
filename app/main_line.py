"""Picks the one line that the screen shows (SPEC.md, section 5)."""

from dataclasses import dataclass

from app.texts import say, say_range, say_time


@dataclass(frozen=True)
class MainLine:
    code: str  # which row of the table is true
    text: str  # the big line
    details: list[str]  # the smaller lines below it


def main_line(forecast):
    """The first row of the table that is true."""
    if forecast.ask_level:
        return MainLine("new_level", say("new_level"), [why_a_new_level(forecast)])
    if forecast.finished:
        return MainLine("finished", finished_text(forecast), booking_details(forecast))
    if forecast.booking:
        return MainLine("booked", booked_text(forecast), booking_details(forecast) + run_out_details(forecast))
    if not forecast.run_out:
        return MainLine("not_enough", say("not_enough"), missing_details(forecast))
    if forecast.run_out.book_now:
        return MainLine("book_now", say("book_now"), run_out_details(forecast) + why_this_time(forecast))
    text = say("book_by", time=say_time(forecast.run_out.book_by, forecast.now))
    return MainLine("book_by", text, run_out_details(forecast) + why_this_time(forecast))


def why_a_new_level(forecast):
    if forecast.ask_level == "old":
        return say("why_old", time=say_time(forecast.last_reading.time, forecast.now))
    return say("why_tap")


def finished_text(forecast):
    if not forecast.booking:
        return say("finished")
    key = "finished_booked" if forecast.booking.expected > forecast.now else "finished_booked_past"
    return say(key, time=say_time(forecast.booking.expected, forecast.now))


def booked_text(forecast):
    key = "booked" if forecast.booking.expected > forecast.now else "booked_past"
    return say(key, time=say_time(forecast.booking.expected, forecast.now))


def booking_details(forecast):
    """F13: is the tanker late, and may the water finish first?"""
    details = []
    if forecast.booking and forecast.booking.late:
        details.append(say("late"))
    if forecast.may_finish_first and not forecast.finished:
        details.append(say("may_finish_first"))
    return details


def missing_details(forecast):
    """F7: what is missing for a first forecast."""
    details = []
    if forecast.readings_missing:
        details.append(say("readings_missing", count=forecast.readings_missing))
    if forecast.days_missing:
        details.append(say("days_missing", count=forecast.days_missing))
    return details


def run_out_details(forecast):
    """F9 and F12: when the water finishes, without and with tap water."""
    run_out = forecast.run_out
    if not run_out:
        return []
    if run_out.hours_left == 0:
        return [say("pump_stops")]
    details = [say("runs_out", range=say_range(run_out.earliest, run_out.latest, forecast.now))]
    if run_out.tap_covers_use:
        details.append(say("tap_covers"))
    elif run_out.days_with_tap and run_out.days_with_tap > 30:
        details.append(say("tap_month"))
    elif run_out.days_with_tap and run_out.days_with_tap >= 0.1:
        details.append(say("tap_days", days=f"{run_out.days_with_tap:.1f}".removesuffix(".0")))
    return details


def why_this_time(forecast):
    """F11 and F14: why we ask to book this early."""
    hours = round(forecast.delay_hours)
    if forecast.run_out.small_sump:
        return [say("small_sump", full=round(forecast.run_out.full_sump_hours), hours=hours)]
    return [say("delay", hours=hours)]
