"""The forecast: when will the water finish, and by when must we book a tanker?

Plain functions, with no web or database code. The rule numbers (F1, F2 and so on)
are explained in SPEC.md, section 4.
"""

from collections import defaultdict
from dataclasses import dataclass
from datetime import datetime, time, timedelta, timezone
from statistics import quantiles

# India has no summer time, so a fixed difference from UTC is enough.
INDIA = timezone(timedelta(hours=5, minutes=30), "IST")

LITRES_PER_CUBIC_FOOT = 28.3168

ONE_DAY = timedelta(days=1)
GOOD_TIME_NEEDED = timedelta(hours=18)  # F5: a day counts from this much good time
DAYS_TO_USE = 7  # F6
OLDEST_DAY = 14  # F6: in days


def box_litres(length_ft, width_ft, depth_ft):
    """F1: the litres in a box-shaped tank, from its size in feet."""
    return length_ft * width_ft * depth_ft * LITRES_PER_CUBIC_FOOT


@dataclass(frozen=True)
class Sump:
    """The underground water tank of one building."""

    full_litres: float
    full_depth_ft: float
    pump_limit_share: float = 0.10  # F2: the pump can't reach this part at the bottom

    @property
    def pump_limit_litres(self):
        return self.full_litres * self.pump_limit_share

    def litres(self, feet):
        """F1: from water depth to litres."""
        return feet * self.full_litres / self.full_depth_ft

    def feet(self, litres):
        return litres * self.full_depth_ft / self.full_litres

    def usable(self, litres):
        """F2: the water that the pump can still reach."""
        return max(litres - self.pump_limit_litres, 0)


@dataclass(frozen=True)
class Event:
    """One confirmed message about the water."""

    kind: str  # "level", "finished", "booked", "arrived" or "tap"
    time: datetime
    feet: float | None = None  # only for "level"
    litres: float | None = None  # only for "arrived"


@dataclass(frozen=True)
class Reading:
    """A known amount of water, from a "level" or a "finished" message."""

    time: datetime
    litres: float
    finished: bool = False


@dataclass(frozen=True)
class Gap:
    """The time between two readings in a row, and the water that came in it."""

    start: Reading
    end: Reading
    tankers: list[Event]
    tap_came: bool

    @property
    def length(self):
        return self.end.time - self.start.time

    @property
    def used_litres(self):
        """F3: what we had, plus what came, minus what is left."""
        return self.start.litres + sum(t.litres for t in self.tankers) - self.end.litres


@dataclass(frozen=True)
class DailyUse:
    """F6: litres a day."""

    low: float
    typical: float
    high: float


def to_reading(event, sump):
    """The reading in this message, or None for the other kinds of message."""
    if event.kind == "level":
        return Reading(event.time, sump.litres(event.feet))
    if event.kind == "finished":
        return Reading(event.time, sump.pump_limit_litres, finished=True)
    return None


def find_gaps(events, sump):
    """Cut the history at each reading. The events must be in time order."""
    gaps = []
    start, tankers, tap_came = None, [], False
    for event in events:
        reading = to_reading(event, sump)
        if event.kind == "arrived":
            tankers.append(event)
        elif event.kind == "tap":
            tap_came = True
        elif reading:
            if start:
                gaps.append(Gap(start, reading, tankers, tap_came))
            start, tankers, tap_came = reading, [], False
    return gaps


def is_good_gap(gap, sump):
    """F4: can we trust the water use in this gap?"""
    return (
        gap.length > timedelta(0)
        and not gap.tap_came
        and not gap.end.finished
        and gap.used_litres >= 0
        and tankers_fitted(gap, sump)
    )


def tankers_fitted(gap, sump):
    """F4: was there room for each tanker, with steady use until it came?"""
    litres = gap.start.litres
    for tanker in gap.tankers:
        litres += tanker.litres
        used_so_far = gap.used_litres * ((tanker.time - gap.start.time) / gap.length)
        if litres - used_so_far > sump.full_litres + 1:  # 1 litre, because decimals are rounded
            return False
    return True


def split_by_day(start, end):
    """Cut a stretch of time at each midnight in India, into (day, how long) pairs."""
    while start < end:
        day = start.astimezone(INDIA).date()
        midnight = datetime.combine(day + ONE_DAY, time(), INDIA)
        stop = min(end, midnight)
        yield day, stop - start
        start = stop


def use_by_day(gaps, sump):
    """F5: the litres used on each day that counts, as {day: litres}."""
    litres = defaultdict(float)
    good_time = defaultdict(timedelta)
    for gap in gaps:
        if is_good_gap(gap, sump):
            for day, part in split_by_day(gap.start.time, gap.end.time):
                litres[day] += gap.used_litres * (part / gap.length)
                good_time[day] += part
    return {
        day: litres[day] * (ONE_DAY / good_time[day])
        for day in good_time
        if good_time[day] >= GOOD_TIME_NEEDED and litres[day] >= 1
    }


def recent_days(by_day, today):
    """F6: the use on the last 7 days that count, none older than 14 days."""
    days = [day for day in sorted(by_day) if (today - day).days <= OLDEST_DAY]
    return [by_day[day] for day in days[-DAYS_TO_USE:]]


def daily_use(days):
    """F6: the median day, with the lower and upper quartile around it."""
    low, typical, high = quantiles(days, n=4, method="inclusive")
    return DailyUse(low, typical, high)
