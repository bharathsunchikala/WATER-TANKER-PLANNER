"""Runs once an hour: sends alerts, and warns the owner in time (SPEC.md, W5 to W7).

Start it with: python -m app.hourly
"""

import logging
import os
import time
from datetime import datetime, timedelta, timezone

from app import database
from app.alerts import LastAlert, needs_alert
from app.forecast import INDIA, make_forecast
from app.mail import Mail
from app.main_line import main_line
from app.settings import from_environment
from app.whatsapp import WhatsApp

FREE_REPLIES = timedelta(hours=24)  # W5
REMIND_BEFORE = (1, 7)  # W7: days before the WhatsApp key ends

log = logging.getLogger(__name__)


def check_everything(db, settings, mail, whatsapp, now):
    for building in database.all_buildings(db):
        try:
            with db.transaction():
                check_building(db, building, settings, mail, whatsapp, now)
        except Exception as error:  # one broken building must not stop the alerts of the others
            log.error("Building %s could not be checked: %s", building.id, type(error).__name__)
    with db.transaction():
        remind_about_the_key(db, settings, mail, now)
        database.forget_old_messages(db)


def check_building(db, building, settings, mail, whatsapp, now):
    events = database.load_events(db, building.id)
    forecast = make_forecast(events, building.sump, now)
    if not needs_alert(forecast, events, database.last_alert(db, building.id), building.sump):
        return
    link = f"{settings.website}/building/{building.code}"
    committee = [person for person in database.load_people(db, building.id) if person.role == "committee"]
    delivered = [send_alert(person, forecast, link, mail, whatsapp, now) for person in committee]
    if any(delivered):  # otherwise the next hour tries again
        litres = forecast.litres if forecast.litres is not None else 0
        database.save_alert(db, building.id, LastAlert(now, litres))
    else:
        log.warning("Building %s needs an alert, but nobody could be reached", building.id)


def send_alert(person, forecast, link, mail, whatsapp, now):
    """W5: by email, and on WhatsApp when the person wrote in the last 24 hours."""
    line = main_line(forecast, person.language)
    lines = [line.text, *line.details, link]
    by_mail = bool(person.email) and mail.send(person.email, line.text, lines)
    may_write = person.whatsapp_id and person.last_message_at and now - person.last_message_at < FREE_REPLIES
    by_whatsapp = bool(may_write) and whatsapp.send(person.whatsapp_id, lines)
    return by_mail or by_whatsapp


def remind_about_the_key(db, settings, mail, now):
    """W7: the WhatsApp key works for only 60 days."""
    ends = settings.whatsapp_key_ends
    if not ends:
        return
    days_left = (ends - now.astimezone(INDIA).date()).days
    due = [days for days in REMIND_BEFORE if days_left <= days]
    new = [days for days in due if database.is_new_notice(db, f"whatsapp key {ends}, {days} days")]
    if new and new[0] == due[0]:
        lines = [f"The WhatsApp key ends on {ends}. Make a new one in Meta's Business Settings and put it in .env."]
        mail.send(settings.owner_email, "The WhatsApp key ends soon", lines)


def tell_owner_whatsapp_is_down(db, settings, mail, now):
    """W7: at most one email a day."""
    today = now.astimezone(INDIA).date()
    if database.is_new_notice(db, f"whatsapp down {today}"):
        lines = ["A WhatsApp message could not be sent. Check the key, and Meta's status page."]
        mail.send(settings.owner_email, "WhatsApp stopped working", lines)


def main():
    logging.basicConfig(level=logging.WARNING)
    settings = from_environment(os.environ)
    mail = Mail(settings.mail_server, settings.mail_user, settings.mail_password, settings.mail_sender)
    whatsapp = WhatsApp(settings.whatsapp_key, settings.whatsapp_phone_number_id)
    while True:
        try:
            with database.connect(settings.database_url, autocommit=True) as db:
                check_everything(db, settings, mail, whatsapp, datetime.now(timezone.utc))
        except Exception as error:  # for example when the database restarts; the next hour tries again
            log.error("The hourly check failed: %s", type(error).__name__)
        time.sleep(3600 - time.time() % 3600)  # until the next full hour


if __name__ == "__main__":
    main()
