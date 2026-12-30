"""Copies the messages of a building to a file, or loads them from one (SPEC.md, H6 and A8).

    python -m app.readings save CODE > readings.csv
    python -m app.readings load CODE paper.csv

The file has the columns time, kind, feet, litres and private. A time without a zone is India time.
"""

import argparse
import csv
import io
import os
import sys
from datetime import datetime
from pathlib import Path

from app import database
from app.accuracy import replay
from app.forecast import INDIA, Event
from app.messages import BIGGEST_TANKER, SMALLEST_TANKER

COLUMNS = ["time", "kind", "feet", "litres", "private"]
KINDS = ("level", "finished", "booked", "arrived", "tap")


def export_text(db, building):
    """H6: everything that is needed to build the history again."""
    text = io.StringIO()
    writer = csv.writer(text, lineterminator="\n")
    writer.writerow(COLUMNS)
    for event in database.load_events(db, building.id):
        numbers = ["" if number is None else number for number in (event.feet, event.litres)]
        writer.writerow([event.time.astimezone(INDIA).isoformat(), event.kind, *numbers, "yes" if event.private else ""])
    return text.getvalue()


def load_file(db, building, file):
    """A8: add the messages from a file, and replay the forecasts that they would have made."""
    known = database.load_events(db, building.id)
    events = []
    for number, row in enumerate(csv.DictReader(file.read_text(encoding="utf-8-sig").splitlines()), start=2):
        try:
            events.append(read_row(row, building.sump))
        except (ValueError, KeyError, TypeError) as error:
            sys.exit(f"Nothing was loaded. Please check line {number}: {error}")
    new = [event for event in events if event not in known]
    database.save_events(db, building.id, new)
    for forecast in replay([*known, *new], building.sump) if new else []:
        database.save_forecast(db, building.id, forecast, replayed=True)
    return len(new)


def read_row(row, sump):
    time, kind = datetime.fromisoformat(row["time"].strip()), row["kind"].strip()
    if time.tzinfo is None:
        time = time.replace(tzinfo=INDIA)
    if kind not in KINDS:
        raise ValueError(f"the kind must be one of {', '.join(KINDS)}")
    feet = float(row["feet"]) if kind == "level" else None
    litres = float(row["litres"]) if kind == "arrived" else None
    if feet is not None and not 0 <= feet <= sump.full_depth_ft:
        raise ValueError(f"the level must be between 0 and {sump.full_depth_ft} feet")
    if litres is not None and not SMALLEST_TANKER <= litres <= BIGGEST_TANKER:
        raise ValueError(f"a tanker has between {SMALLEST_TANKER} and {BIGGEST_TANKER} litres")
    return Event(kind, time, feet, litres, private=kind == "arrived" and bool((row.get("private") or "").strip()))


def main():
    parser = argparse.ArgumentParser(description="Save the messages of a building to a file, or load them from one.")
    parser.add_argument("action", choices=["save", "load"])
    parser.add_argument("code", help="the last part of the residents' private link")
    parser.add_argument("file", nargs="?", type=Path, help="only for load")
    given = parser.parse_args()
    if given.action == "load" and not given.file:
        parser.error("load needs a file")
    with database.connect(os.environ["DATABASE_URL"]) as db:
        building = database.find_building(db, given.code) or parser.error("there is no building with this code")
        if given.action == "save":
            print(export_text(db, building), end="")
        else:
            print(f"{load_file(db, building, given.file)} new messages loaded")


if __name__ == "__main__":
    main()
