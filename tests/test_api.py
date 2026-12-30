"""Tests for the "try it" box over the web (SPEC.md, T1 to T5, S1)."""

import logging
from datetime import timedelta

import pytest
from fastapi.testclient import TestClient

from app.api import create_app
from app.messages import Meaning
from app.settings import Settings
from tests.histories import after


class Clock:
    """Starts at 10 in the morning. One second passes each time someone looks at it."""

    def __init__(self):
        self.now = after(10)

    def __call__(self):
        self.now += timedelta(seconds=1)
        return self.now


class Visitor:
    """A browser: it keeps its own copy of the demo building and sends it along each time."""

    def __init__(self, app, address="1.2.3.4"):
        self.web = TestClient(app, client=(address, 5000))
        self.demo = {"started": None, "added": [], "waiting": None}
        self.language = "en"

    def open(self):
        return self.post("/api/try/screen", {})

    def send(self, text):
        return self.post("/api/try/message", {"text": text})

    def post(self, path, extra):
        response = self.web.post(path, json={"demo": self.demo, "language": self.language, **extra})
        if response.status_code == 200:
            self.demo = response.json()["demo"]
        return response


@pytest.fixture
def clock():
    return Clock()


@pytest.fixture
def app(clock):
    return create_app(Settings(), clock)


def text_of(response):
    return response.json()["screen"]["text"]


def test_t4_the_demo_starts_at_6_feet(app):
    screen = Visitor(app).open().json()["screen"]
    assert (screen["sump"]["feet"], screen["text"]) == (6, "Book by 2:30 PM tomorrow")


def test_t4_the_whole_story(app):
    visitor = Visitor(app)
    visitor.open()
    assert visitor.send("sump lo 4 feet neellu unnayi").json()["lines"] == ["4 feet of water in the sump. Is that right?"]
    assert text_of(visitor.send("yes")) == "Book by 11:00 AM today"
    visitor.send("tanker vachindi 10000 litres")
    assert text_of(visitor.send("yes")) == "Book by 7:00 AM tomorrow"
    visitor.send("neellu ayipoyayi")
    assert text_of(visitor.send("yes")) == "Water finished. Book now"


def test_t1_one_visitor_never_changes_what_another_one_sees(app):
    first, second = Visitor(app, "1.1.1.1"), Visitor(app, "2.2.2.2")
    first.send("neellu ayipoyayi")
    first.send("yes")
    assert text_of(first.open()) == "Water finished. Book now"
    assert text_of(second.open()) == "Book by 2:30 PM tomorrow"


def test_t1_the_copy_stays_when_the_page_is_opened_again(app, clock):
    visitor = Visitor(app)
    visitor.send("4 feet")
    visitor.send("yes")
    clock.now += timedelta(hours=1)
    assert visitor.open().json()["screen"]["sump"]["feet"] < 4


def test_the_demo_starts_again_after_12_hours(app, clock):
    visitor = Visitor(app)
    visitor.send("4 feet")
    visitor.send("yes")
    clock.now += timedelta(hours=12, minutes=1)
    answer = visitor.open().json()
    assert (answer["screen"]["sump"]["feet"], answer["demo"]["added"]) == (6, [])


def test_t2_what_visitors_type_is_not_in_the_log(app, caplog):
    caplog.set_level(logging.DEBUG)
    visitor = Visitor(app)
    visitor.send("my secret words")
    visitor.send("x" * 201)
    assert "secret" not in caplog.text and "xxxx" not in caplog.text


def test_t2_a_broken_request_is_not_repeated_or_logged(app, caplog):
    caplog.set_level(logging.DEBUG)
    web = TestClient(app, raise_server_exceptions=False)
    for body in ('{"text": "my secret \\ud800"}', '{"text": "my secret", "demo": {"started": NaN}}', '{"text": ["my secret"]}'):
        answer = web.post("/api/try/message", content=body, headers={"content-type": "application/json"})
        assert answer.status_code == 422, body
        assert "secret" not in answer.text and "secret" not in caplog.text


def test_t5_200_letters_a_message(app):
    visitor = Visitor(app)
    assert visitor.send("x" * 200).status_code == 200
    assert visitor.send("x" * 201).status_code == 422


def test_t5_30_messages_an_hour(app, clock):
    visitor = Visitor(app)
    assert [visitor.send("hello").status_code for _ in range(31)] == [200] * 30 + [429]
    answer = visitor.send("hello")
    assert answer.json()["detail"] == "That was a lot of messages. Please try again in an hour."
    assert visitor.open().status_code == 200  # looking is still fine
    assert Visitor(app, "9.9.9.9").send("hello").status_code == 200
    clock.now += timedelta(hours=1)
    assert visitor.send("hello").status_code == 200


def test_t5_ai_reads_are_limited(clock):
    asked = []

    def ai(text):
        asked.append(text)
        return Meaning("booked")

    app = create_app(Settings(), clock, ask_ai=ai)
    visitor = Visitor(app)
    for number in range(7):
        answer = visitor.send(f"strange words {number}")
    assert len(asked) == 5
    assert not answer.json()["understood"]  # M9: the app goes on without the AI
    visitor.send("4 feet")
    assert len(asked) == 5


def test_d4_the_language_can_change_at_any_time(app):
    visitor = Visitor(app)
    visitor.send("4 feet")
    visitor.language = "te"
    assert visitor.send("అవును").json()["lines"][0] == "సేవ్ అయింది."
    visitor.language = "hi"
    assert text_of(visitor.open()) == "आज 11:00 AM तक बुक करें"


@pytest.mark.parametrize(
    "event",
    [
        {"kind": "party", "time": "2026-12-14T09:00:00+05:30"},
        {"kind": "level", "time": "2026-12-14T09:00:00+05:30", "feet": 1e9},
        {"kind": "level", "time": "2026-12-14T09:00:00+05:30"},
        {"kind": "arrived", "time": "2026-12-14T09:00:00+05:30", "litres": -5},
        {"kind": "arrived", "time": "2026-12-14T09:00:00+05:30"},
        {"kind": "level", "time": "2026-12-14T09:00:00", "feet": 4},
        {"kind": "level", "time": "never", "feet": 4},
    ],
)
def test_a_browser_that_sends_nonsense_gets_an_error_and_not_a_crash(app, event):
    visitor = Visitor(app)
    visitor.demo = {"started": "2026-12-14T08:00:00+05:30", "added": [event], "waiting": None}
    assert visitor.open().status_code == 422


def test_messages_outside_the_time_of_the_demo_are_ignored(app):
    visitor = Visitor(app)
    before = {"kind": "level", "time": "2026-12-13T09:00:00+05:30", "feet": 1}
    future = {"kind": "level", "time": "2027-12-14T09:00:00+05:30", "feet": 1}
    visitor.demo = {"started": "2026-12-14T09:30:00+05:30", "added": [before, future], "waiting": None}
    assert visitor.open().json()["demo"]["added"] == []


def test_too_many_events_are_refused(app):
    visitor = Visitor(app)
    event = {"kind": "tap", "time": "2026-12-14T09:45:00+05:30"}
    visitor.demo = {"started": "2026-12-14T09:30:00+05:30", "added": [event] * 401, "waiting": None}
    assert visitor.open().status_code == 422


def test_health_without_a_database(app):
    assert TestClient(app).get("/api/health").json() == {"ok": True, "database": False}


def test_safety_headers(app):
    headers = TestClient(app).get("/api/health").headers
    assert headers["x-content-type-options"] == "nosniff"
    assert headers["referrer-policy"] == "no-referrer"  # a private link must not leak to other sites
    assert "default-src 'self'" in headers["content-security-policy"]


def test_an_unknown_api_address_is_not_the_website(app):
    assert TestClient(app).get("/api/nothing").status_code == 404
