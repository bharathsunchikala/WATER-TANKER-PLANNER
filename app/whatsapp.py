"""Talks to WhatsApp through Meta's Cloud API (SPEC.md, W1 to W3).

People are known by Meta's user ID. Phone numbers are never read or kept.
"""

import hashlib
import hmac
import logging
from dataclasses import dataclass
from datetime import datetime, timezone

import httpx

API = "https://graph.facebook.com/v26.0"

log = logging.getLogger(__name__)


@dataclass(frozen=True)
class Message:
    id: str
    user_id: str
    time: datetime
    text: str | None  # None for pictures, voice notes and so on


def signature_is_right(body, header, app_secret):
    """W2: Meta signs each delivery with the app secret, which only Meta and we know."""
    if not app_secret or not header:
        return False
    expected = "sha256=" + hmac.new(app_secret.encode(), body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected.encode(), header.encode())


def read_messages(delivery):
    """The messages in one delivery. Anything that does not look like a message is skipped."""
    messages = []
    for entry in part(delivery, "entry"):
        for change in part(entry, "changes"):
            for message in part(part(change, "value", {}), "messages"):
                try:
                    messages.append(read_one(message))
                except (KeyError, TypeError, ValueError, OverflowError) as error:
                    log.warning("A WhatsApp message could not be read: %s", type(error).__name__)
    return messages


def part(thing, name, otherwise=()):
    """One part of a delivery, or nothing when it is missing or strange."""
    found = thing.get(name) if isinstance(thing, dict) else None
    return found if isinstance(found, list | dict) else otherwise


def read_one(message):
    return Message(
        id=message["id"],
        user_id=message["from_user_id"],
        time=datetime.fromtimestamp(int(message["timestamp"]), timezone.utc),
        text=message["text"]["body"] if message["type"] == "text" else None,
    )


class WhatsApp:
    def __init__(self, token, phone_number_id, client=None):
        self.token, self.phone_number_id = token, phone_number_id
        self.client = client or httpx.Client(timeout=10)

    def send(self, user_id, lines):
        """Send a text. Returns False when it did not work (W7)."""
        body = {
            "messaging_product": "whatsapp",
            "recipient_type": "individual",
            "recipient": user_id,
            "type": "text",
            "text": {"body": "\n".join(lines)},
        }
        headers = {"Authorization": f"Bearer {self.token}"}
        try:
            response = self.client.post(f"{API}/{self.phone_number_id}/messages", json=body, headers=headers)
        except httpx.HTTPError as error:
            log.warning("WhatsApp can't be reached: %s", type(error).__name__)
            return False
        if response.is_error:
            log.warning("WhatsApp refused a message: %s", response.status_code)
        return not response.is_error
