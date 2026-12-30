"""Reads and writes the database, with plain SQL."""

import secrets
from dataclasses import dataclass
from pathlib import Path

import psycopg
from psycopg.rows import class_row

from app.forecast import Event, Sump

SCHEMA = Path(__file__).with_name("schema.sql")


@dataclass(frozen=True)
class Building:
    id: int
    code: str
    name: str
    label: str
    full_litres: float
    full_depth_ft: float
    pump_limit_share: float
    flats: int

    @property
    def sump(self):
        return Sump(self.full_litres, self.full_depth_ft, self.pump_limit_share)


def connect(url):
    """A connection. Used with `with`, it saves at the end, or undoes everything after an error."""
    return psycopg.connect(url, connect_timeout=5)


def create_tables(db):
    db.execute(SCHEMA.read_text(encoding="utf-8"))


def add_building(db, name, label, full_litres, full_depth_ft, flats, pump_limit_share=0.10):
    """The code in the private link is random, so nobody can guess it."""
    code = secrets.token_urlsafe(16)
    db.execute(
        """
        INSERT INTO buildings (code, name, label, full_litres, full_depth_ft, pump_limit_share, flats)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """,
        (code, name, label, full_litres, full_depth_ft, pump_limit_share, flats),
    )
    return find_building(db, code)


def find_building(db, code):
    cursor = db.cursor(row_factory=class_row(Building))
    return cursor.execute("SELECT * FROM buildings WHERE code = %s", (code,)).fetchone()


def save_events(db, building_id, events):
    with db.cursor() as cursor:
        cursor.executemany(
            "INSERT INTO events (building_id, kind, time, feet, litres) VALUES (%s, %s, %s, %s, %s)",
            [(building_id, event.kind, event.time, event.feet, event.litres) for event in events],
        )


def load_events(db, building_id):
    """The events of one building, oldest first."""
    cursor = db.cursor(row_factory=class_row(Event))
    query = "SELECT kind, time, feet, litres FROM events WHERE building_id = %s ORDER BY time, id"
    return cursor.execute(query, (building_id,)).fetchall()
