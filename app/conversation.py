"""The conversation with the watchman (SPEC.md, M3 to M9).

One function answers one message. The "try it" box and WhatsApp both use it. It saves
nothing itself: it says what to save, and what now waits for a "yes".
"""

from dataclasses import dataclass, field
from datetime import datetime, timedelta

from app.forecast import ROUNDING, Event, find_gaps, in_time_order, make_forecast
from app.main_line import main_line
from app.messages import BIGGEST_TANKER, SMALLEST_TANKER, is_private, read_litres, read_message
from app.texts import EXAMPLES, say, say_decimal, say_number

WAITS_FOR = timedelta(hours=12)  # M3


@dataclass(frozen=True)
class Waiting:
    """M3: the one message that is not saved yet."""

    kind: str  # "level", "finished", "booked", "arrived" or "tap"
    time: datetime  # when it was sent, which is also the time that is saved
    feet: float | None = None
    litres: float | None = None
    question: str = "confirm"  # what we asked: "confirm", "litres" (M5) or "tap" (M7)
    private: bool = False  # C4


@dataclass(frozen=True)
class Answer:
    lines: list[str]
    waiting: Waiting | None = None
    saved: list[Event] = field(default_factory=list)
    choices: list[str] = field(default_factory=list)  # buttons for the next message
    understood: bool = True


def reply_to(text, sent, waiting, events, sump, language, ask_ai):
    """Answer one message. `ask_ai` is a function that is used only when the simple rules fail (M8)."""
    if waiting and sent - waiting.time > WAITS_FOR:
        waiting = None
    if waiting and waiting.question == "litres" and (litres := read_litres(text)):
        private = waiting.private or is_private(text)
        return confirm(Waiting("arrived", waiting.time, litres=litres, private=private), language)

    meaning = read_message(text) or ask_ai(text)
    if not meaning:
        lines = [say(language, "not_understood"), *EXAMPLES[language]]
        return Answer(lines, waiting, choices=choices_for(waiting, language), understood=False)
    if meaning.kind == "yes":
        return answer_to_yes(waiting, events, sump, sent, language)
    if meaning.kind == "no":
        return Answer([say(language, "ok" if not waiting or waiting.question == "tap" else "not_saved")])
    if meaning.kind == "level" and not 0 <= meaning.feet <= sump.full_depth_ft:
        return Answer([say(language, "level_impossible", full=say_decimal(sump.full_depth_ft))])
    if meaning.kind == "arrived" and not SMALLEST_TANKER <= (meaning.litres or 0) <= BIGGEST_TANKER:
        return ask_litres(Waiting("arrived", sent, question="litres", private=is_private(text)), language)
    private = meaning.kind == "arrived" and is_private(text)
    return confirm(Waiting(meaning.kind, sent, meaning.feet, meaning.litres, private=private), language)


def confirm(waiting, language):
    """M3: say what was understood, and wait for "yes"."""
    values = {}
    if waiting.kind == "level":
        values["feet"] = say_decimal(waiting.feet)
    if waiting.kind == "arrived":
        values["litres"] = say_number(waiting.litres)
    key = "heard_private" if waiting.private else f"heard_{waiting.kind}"
    line = f"{say(language, key, **values)} {say(language, 'right')}"
    return Answer([line], waiting, choices=choices_for(waiting, language))


def ask_litres(waiting, language):
    return Answer([say(language, "how_many_litres")], waiting, choices=choices_for(waiting, language))


def choices_for(waiting, language):
    if not waiting:
        return []
    if waiting.question == "litres":
        return [say(language, "litres", litres=litres) for litres in ("5,000", "10,000")]
    return [say(language, "yes"), say(language, "no")]


def answer_to_yes(waiting, events, sump, now, language):
    if not waiting:
        return Answer([say(language, "nothing_waiting")])
    if waiting.question == "litres":
        return ask_litres(waiting, language)

    event = Event(waiting.kind, waiting.time, waiting.feet, waiting.litres, waiting.private)
    saved = say(language, "saved")
    if waiting.kind == "level" and rose_for_no_known_reason(event, events, sump):
        question = Waiting("tap", waiting.time, question="tap")
        choices = choices_for(question, language)
        return Answer([saved, say(language, "did_tap_come")], question, [event], choices)
    if waiting.kind == "arrived" and not tanker_fits(event, events, sump):
        return Answer([saved, say(language, "level_after_tanker")], saved=[event])
    if waiting.kind == "tap" and waiting.question != "tap":
        return Answer([saved, say(language, "level_after_tap")], saved=[event])
    line = main_line(make_forecast([*events, event], sump, now), language)
    return Answer([saved, line.text], saved=[event])


def rose_for_no_known_reason(level, events, sump):
    """M7: more water than at the last reading, and nobody reported where it came from."""
    earlier = [event for event in events if event.time <= level.time]
    gaps = find_gaps(in_time_order([*earlier, level]), sump)
    if not gaps:
        return False
    gap = gaps[-1]
    return gap.end.litres - gap.start.litres > ROUNDING and not gap.tankers and not gap.tap_came


def tanker_fits(tanker, events, sump):
    """M5: was there room for it, as far as we know?"""
    before = make_forecast(events, sump, tanker.time)
    return before.litres is None or before.litres + tanker.litres <= sump.full_litres + ROUNDING
