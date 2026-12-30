"""Decides when the committee gets an alert (SPEC.md, W6)."""

from dataclasses import dataclass
from datetime import datetime, timedelta

from app.forecast import ROUNDING, to_reading

ALERT_BEFORE = timedelta(hours=3)


@dataclass(frozen=True)
class LastAlert:
    time: datetime
    litres: float  # the level at that time


def needs_alert(forecast, events, last_alert, sump):
    """W6: the book-by time is 3 hours away or closer, and this is new."""
    if forecast.ask_level or forecast.booking:
        return False
    run_out = forecast.run_out
    urgent = forecast.finished or (run_out and run_out.book_by - forecast.now <= ALERT_BEFORE)
    return bool(urgent) and (last_alert is None or something_changed(events, last_alert, sump))


def something_changed(events, last_alert, sump):
    """W6: since the last alert there was a booking, a tanker or a higher level."""
    for event in events:
        if event.time <= last_alert.time:
            continue
        reading = to_reading(event, sump)
        if event.kind in ("booked", "arrived") or (reading and reading.litres > last_alert.litres + ROUNDING):
            return True
    return False
