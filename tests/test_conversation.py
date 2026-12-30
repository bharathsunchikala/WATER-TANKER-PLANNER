"""Tests for the conversation with the watchman (SPEC.md, M3 to M7 and M9)."""

from datetime import timedelta

import pytest

from app.conversation import Waiting, reply_to
from app.forecast import Event
from app.messages import Meaning
from tests.histories import DEMO_SUMP, SMALL_SUMP, after, arrived, booked, level, steady_history, tap


class Chat:
    """A watchman who sends one message after another, one minute apart."""

    def __init__(self, events=(), sump=SMALL_SUMP, ai=lambda text: None, start=after(0)):
        self.events, self.sump, self.ai, self.now = list(events), sump, ai, start
        self.waiting = None

    def send(self, text, wait=timedelta(minutes=1)):
        self.now += wait
        answer = reply_to(text, self.now, self.waiting, self.events, self.sump, "en", self.ai)
        self.waiting = answer.waiting
        self.events += answer.saved
        return answer

    def kinds(self):
        return [event.kind for event in self.events]


# M3: save only after "yes"


def test_m3_the_reply_says_what_was_understood_and_saves_nothing_yet():
    answer = Chat().send("sump lo 4 feet neellu unnayi")
    assert answer.lines == ["4 feet of water in the sump. Is that right?"]
    assert answer.choices == ["yes", "no"]
    assert answer.saved == []


def test_m3_yes_saves_it():
    chat = Chat()
    chat.send("4 feet")
    assert chat.send("avunu").lines[0] == "Saved."
    assert chat.kinds() == ["level"]


def test_m3_no_drops_it():
    chat = Chat()
    chat.send("4 feet")
    assert chat.send("kaadu").lines == ["OK, not saved. Please send it again."]
    chat.send("yes")
    assert chat.events == []


def test_m3_the_saved_time_is_when_the_message_was_sent():
    chat = Chat()
    chat.send("4 feet")
    sent = chat.now
    chat.send("yes", wait=timedelta(hours=3))
    assert chat.events == [Event("level", sent, feet=4)]


def test_m3_a_newer_message_replaces_the_one_that_waits():
    chat = Chat()
    chat.send("4 feet")
    chat.send("tanker book chesanu")
    chat.send("yes")
    chat.send("yes")
    assert chat.kinds() == ["booked"]


def test_m3_after_12_hours_the_message_is_dropped():
    on_time, too_late = Chat(), Chat()
    for chat in (on_time, too_late):
        chat.send("4 feet")
    on_time.send("yes", wait=timedelta(hours=12))
    too_late.send("yes", wait=timedelta(hours=12, minutes=1))
    assert (on_time.kinds(), too_late.kinds()) == (["level"], [])


def test_m3_yes_with_nothing_waiting_saves_nothing():
    answer = Chat().send("yes")
    assert answer.saved == []
    assert answer.lines[0] == "There is nothing to save right now."


@pytest.mark.parametrize(
    ("text", "question"),
    [
        ("4 feet 6 inches", "4.5 feet of water in the sump. Is that right?"),
        ("tanker book chesanu", "You booked a tanker. Is that right?"),
        ("tanker vachindi 10000 litres", "A tanker came with 10,000 litres. Is that right?"),
        ("nalla neellu vachayi", "Municipal tap water came. Is that right?"),
        ("neellu ayipoyayi", "The water has finished. Is that right?"),
    ],
)
def test_m1_each_message_gets_its_own_question(text, question):
    assert Chat().send(text).lines == [question]


# M4: levels


@pytest.mark.parametrize("text", ["-1 feet", "6.1 feet", "60 feet"])
def test_m4_a_level_that_can_not_be_true_is_not_saved(text):
    chat = Chat()
    answer = chat.send(text)
    assert answer.lines == ["The sump is 6 feet deep, so the level must be between 0 and 6 feet. How many feet of water?"]
    chat.send("yes")
    assert chat.events == []


@pytest.mark.parametrize("text", ["0 feet", "6 feet"])
def test_m4_empty_and_full_are_fine(text):
    chat = Chat()
    chat.send(text)
    chat.send("yes")
    assert chat.kinds() == ["level"]


# M5: missing numbers


def test_m5_a_tanker_without_litres():
    chat = Chat()
    answer = chat.send("tanker vachindi")
    sent = chat.now
    assert (answer.lines, answer.choices) == (["How much water came: 5,000 or 10,000 litres?"], ["5,000 litres", "10,000 litres"])
    assert chat.send("5000").lines == ["A tanker came with 5,000 litres. Is that right?"]
    chat.send("yes")
    assert chat.events == [Event("arrived", sent, litres=5_000)]


def test_c4_a_private_tanker():
    chat = Chat()
    assert chat.send("private tanker vachindi 5000").lines == ["A private tanker came with 5,000 litres. Is that right?"]
    chat.send("yes")
    assert chat.events[0].private


def test_c4_private_is_remembered_while_we_ask_for_the_litres():
    chat = Chat()
    chat.send("ప్రైవేట్ ట్యాంకర్ వచ్చింది")
    chat.send("5000")
    chat.send("yes")
    assert (chat.events[0].litres, chat.events[0].private) == (5_000, True)


def test_c4_without_the_word_it_is_a_water_board_tanker():
    chat = Chat()
    chat.send("tanker vachindi 5000")
    chat.send("yes")
    assert not chat.events[0].private


def test_m5_yes_is_not_an_answer_to_how_many_litres():
    chat = Chat()
    chat.send("tanker vachindi")
    assert chat.send("yes").lines == ["How much water came: 5,000 or 10,000 litres?"]
    assert chat.events == []


def test_m5_ask_for_the_level_when_the_tanker_can_not_fit():
    chat = Chat([level(0, 3)])
    chat.send("tanker vachindi 10000")
    assert chat.send("yes").lines == ["Saved.", "That is more than the sump had room for. How many feet of water are in it now?"]


def test_m5_no_extra_question_when_the_tanker_fits():
    chat = Chat([level(0, 2)])
    chat.send("tanker vachindi 5000")
    assert "How many feet" not in " ".join(chat.send("yes").lines)


def test_m5_the_use_since_the_last_reading_makes_room():
    # 5,000 litres at midnight, 4,800 used a day. Ten hours later there is room for 5,000 more, but not at once.
    history = steady_history(SMALL_SUMP, 6_000, 4_800)
    at_once, later = Chat(history), Chat(history, start=after(10))
    for chat in (at_once, later):
        chat.send("tanker vachindi 5000")
    assert "How many feet" in " ".join(at_once.send("yes").lines)
    assert "How many feet" not in " ".join(later.send("yes").lines)


def test_m5_ask_for_the_level_after_tap_water():
    chat = Chat([level(0, 3)])
    chat.send("nalla neellu vachayi")
    assert chat.send("yes").lines == ["Saved.", "When the tap water stops, please send the level."]


# M6 and M7: tap water


def test_m7_a_level_that_rose_for_no_known_reason():
    chat = Chat([level(0, 3)])
    chat.send("5 feet")
    answer = chat.send("yes")
    assert answer.lines == ["Saved.", "The level went up, but no tanker or tap water was reported. Did tap water come?"]
    assert answer.choices == ["yes", "no"]


def test_m7_yes_saves_tap_water_before_that_reading():
    chat = Chat([level(0, 3)])
    chat.send("5 feet")
    sent = chat.now
    chat.send("yes")
    chat.send("yes")
    assert chat.events[1:] == [Event("level", sent, feet=5), Event("tap", sent)]
    # The level is known, so the app must not ask for it again
    assert "send the level" not in " ".join(chat.send("yes").lines)


def test_m7_no_saves_only_the_level():
    chat = Chat([level(0, 3)])
    chat.send("5 feet")
    chat.send("yes")
    assert chat.send("no").lines == ["OK."]
    assert chat.kinds() == ["level", "level"]


@pytest.mark.parametrize("reported", [tap(0.001), arrived(0.001, 3_000)])
def test_m7_no_question_when_the_water_was_reported(reported):
    chat = Chat([level(0, 3), reported])
    chat.send("5 feet")
    assert "went up" not in " ".join(chat.send("yes").lines)


def test_m7_no_question_when_the_level_fell_or_is_the_first():
    for history in ([], [level(0, 5)], [level(0, 4)]):
        chat = Chat(history)
        chat.send("4 feet")
        assert "went up" not in " ".join(chat.send("yes").lines)


# After saving, the forecast


def test_after_saving_the_reply_gives_the_answer():
    history = steady_history(DEMO_SUMP, DEMO_SUMP.litres(6), 12_000, delay=30)
    chat = Chat(history, DEMO_SUMP)
    chat.send("4 feet")
    assert chat.send("yes").lines == ["Saved.", "Book by 1:30 AM today"]


# M8 and M9: the AI is second


def test_m8_the_ai_is_asked_only_when_the_rules_fail():
    asked = []

    def ai(text):
        asked.append(text)
        return Meaning("level", feet=4)

    chat = Chat(ai=ai)
    chat.send("tanker book chesanu")
    chat.send("yes")
    assert asked == []
    assert chat.send("naalugu adugulu").lines == ["4 feet of water in the sump. Is that right?"]
    assert asked == ["naalugu adugulu"]


def test_m8_numbers_from_the_ai_are_checked_too():
    assert "between 0 and 6 feet" in Chat(ai=lambda text: Meaning("level", feet=90)).send("x").lines[0]
    assert "How much water came" in Chat(ai=lambda text: Meaning("arrived", litres=3)).send("x").lines[0]


def test_m9_without_an_answer_the_reply_shows_the_examples():
    answer = Chat().send("good morning")
    assert answer.lines[0] == "Sorry, I did not understand. Please send one thing at a time, like these:"
    assert answer.lines[1:] == [
        "sump lo 4 feet neellu unnayi",
        "tanker book chesanu",
        "tanker vachindi 10000 litres",
        "nalla neellu vachayi",
        "neellu ayipoyayi",
    ]
    assert not answer.understood


def test_m9_an_unclear_message_does_not_lose_the_one_that_waits():
    chat = Chat()
    chat.send("4 feet")
    chat.send("good morning")
    chat.send("yes")
    assert chat.kinds() == ["level"]


def test_a_message_that_waits_is_a_plain_value():
    chat = Chat()
    chat.send("4 feet")
    assert chat.waiting == Waiting("level", chat.now, feet=4, litres=None, question="confirm", private=False)


def test_an_open_booking_is_answered_with_the_expected_time():
    chat = Chat([booked(-24), arrived(-1, 5_000), level(0, 3)])
    chat.send("tanker book chesanu")
    assert chat.send("yes").lines == ["Saved.", "Tanker booked. Expected by 12:00 AM on Wednesday, 16 December"]
