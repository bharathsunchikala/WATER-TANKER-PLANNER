"""Every sentence that people read, and how times and numbers look."""

from datetime import timedelta

from app.forecast import INDIA

TEXTS = {
    # The main line (SPEC.md, section 5)
    "new_level": "Please send a new level",
    "finished": "Water finished. Book now",
    "finished_booked": "Water finished. Tanker expected by {time}",
    "finished_booked_past": "Water finished. The tanker was expected by {time}",
    "booked": "Tanker booked. Expected by {time}",
    "booked_past": "Tanker booked. It was expected by {time}",
    "not_enough": "Not enough data yet",
    "book_now": "Book now",
    "book_by": "Book by {time}",
    # The smaller lines below it
    "why_old": "The last level is from {time}. That is over 48 hours ago.",
    "why_tap": "Tap water came after the last level, so we don't know how full the sump is.",
    "readings_missing": "Levels still needed: {count}.",
    "days_missing": "Days with good readings still needed: {count}.",
    "runs_out": "The water will finish {range}.",
    "pump_stops": "The water is down to where the pump stops.",
    "delay": "A tanker takes about {hours} hours to come. We add 12 hours to be safe.",
    "small_sump": (
        "Even a full sump lasts only {full} hours here. A tanker needs {hours} hours, and we add 12 to be safe. "
        "So book the next tanker as soon as one has come."
    ),
    "may_finish_first": "The water may finish before the tanker comes.",
    "late": "The tanker is over 12 hours late. Did the tanker come?",
    "tap_days": "If tap water comes as usual, the water lasts about {days} days.",
    "tap_month": "If tap water comes as usual, the water lasts more than a month.",
    "tap_covers": "If tap water comes as usual, it covers all the water you use.",
}

WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
]  # fmt: skip


def say(key, **values):
    return TEXTS[key].format(**values)


def say_number(number):
    """D5: Indian style. The last 3 digits, then groups of 2: 3,39,508."""
    digits = str(round(number))
    groups = [digits[-3:]]
    digits = digits[:-3]
    while digits:
        groups.insert(0, digits[-2:])
        digits = digits[:-2]
    return ",".join(groups)


def say_clock(moment):
    """D5: 12-hour time, like 4:30 PM."""
    half = "AM" if moment.hour < 12 else "PM"
    return f"{moment.hour % 12 or 12}:{moment.minute:02} {half}"


def say_day(day, today):
    names = {today - timedelta(days=1): "yesterday", today: "today", today + timedelta(days=1): "tomorrow"}
    return names.get(day) or f"on {WEEKDAYS[day.weekday()]}, {day.day} {MONTHS[day.month - 1]}"


def say_time(moment, now):
    """For example: 6:00 PM today."""
    moment, now = moment.astimezone(INDIA), now.astimezone(INDIA)
    return f"{say_clock(moment)} {say_day(moment.date(), now.date())}"


def say_range(start, end, now):
    """For example: between 2:00 PM and 6:30 PM tomorrow."""
    start, end = start.astimezone(INDIA), end.astimezone(INDIA)
    same_day = start.date() == end.date()
    return f"between {say_clock(start) if same_day else say_time(start, now)} and {say_time(end, now)}"
