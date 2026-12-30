"""Reads one message with simple rules (SPEC.md, M1, M2, M4 and M8).

The rules never guess. If a message is unclear, says two things at once or says that
something did not happen, the answer is None, and the app asks again.
"""

import re
import unicodedata
from dataclasses import dataclass


@dataclass(frozen=True)
class Meaning:
    kind: str  # "level", "finished", "booked", "arrived", "tap", "yes" or "no"
    feet: float | None = None  # only for "level"
    litres: float | None = None  # only for "arrived", None when the message does not say


YES = ["yes", "y", "ok", "okay", "correct", "avunu", "sare", "haan", "han", "ha", "అవును", "సరే", "हाँ", "हां", "ठीक है"]
NO = ["no", "n", "wrong", "kaadu", "kadu", "nahi", "nahin", "కాదు", "नहीं", "नही"]

# These turn the meaning around, like "the tanker has not arrived"
NOT = [
    "not", "didn t", "hasn t", "did nt", "cancel", "cancelled", "canceled",
    "raledu", "ledu", "kaadu", "kadu", "nahi", "nahin",
    "రాలేదు", "లేదు", "కాదు", "రద్దు", "नहीं", "नही", "रद्द",
]  # fmt: skip

TANKER = ["tanker", "tankar", "ట్యాంకర్", "టాంకర్", "టాంకరు", "ట్యాంకరు", "टैंकर", "टेंकर"]
TAP = [
    "tap", "nalla", "nala", "nal", "municipal", "manjeera", "manjira",
    "నల్లా", "నల్ల", "కుళాయి", "మంజీరా", "नल", "नल्ला",
]  # fmt: skip
CAME = [
    "came", "come in", "arrived", "delivered", "vachindi", "vacchindi", "vachesindi", "vachayi", "vacchayi",
    "aaya", "aya", "aa gaya", "aagaya", "aa gayi",
    "వచ్చింది", "వచ్చేసింది", "వచ్చాయి", "వచ్చాయ్", "आया", "आ गया", "आ गयी", "आ गई",
]  # fmt: skip
BOOKED = [
    "booked", "booking done", "book done",
    "book chesanu", "book chesa", "book chesam", "book chesamu", "book chesaru", "book ayindi", "book aindi",
    "book kiya", "book kar diya", "book kardiya", "book ho gaya", "book karaya",
    "బుక్ చేశాను", "బుక్ చేసాను", "బుక్ చేశాం", "బుక్ చేశాము", "బుక్ చేశారు", "బుక్ అయింది", "బుక్ అయ్యింది",
    "बुक किया", "बुक कर दिया", "बुक हो गया", "बुक कराया",
]  # fmt: skip
FINISHED = [
    "finished", "empty", "no water", "water over", "water is over",
    "ayipoyayi", "aipoyayi", "ayipoyindi", "aipoyindi", "ayipoindi", "aipoindi", "ayipoinayi", "aipoinayi",
    "khatam", "khatm", "khali", "khaali",
    "అయిపోయాయి", "అయిపోయింది", "అయిపోయినాయి", "ఖాళీ", "खत्म", "ख़त्म", "खाली",
]  # fmt: skip

PRIVATE = ["private", "praivet", "ప్రైవేట్", "ప్రైవేటు", "प्राइवेट", "निजी"]

FEET = "feet|foot|ft|adugulu|adugula|adugu|అడుగులు|అడుగుల|అడుగు|ఫీట్లు|ఫీట్|ఫీట్ల|फीट|फ़ीट|फुट|फ़ुट|'"
INCHES = 'inches|inch|angulalu|అంగుళాలు|అంగుళాల|ఇంచులు|इंच|"'
THOUSAND = "k|thousand|velu|hazaar|hazar|వేలు|వేల|हजार|हज़ार"

SMALLEST_TANKER, BIGGEST_TANKER = 500, 50_000  # litres; other numbers in a tanker message mean something else


def tidy(text):
    """Lower case, the same spelling for the same letter, and digits as 0 to 9 in every script."""
    text = unicodedata.normalize("NFC", text).lower()
    text = "".join(str(unicodedata.decimal(c)) if c.isdecimal() else c for c in text)
    return re.sub("[’‘′`]", "'", re.sub("[“”″]", '"', text))


def words_only(text):
    """The words with one space around each, so that whole words can be found."""
    kept = "".join(" " if unicodedata.category(c)[0] in "PSZC" else c for c in tidy(text))
    return f" {' '.join(kept.split())} "


def has_any(words, phrases):
    return any(words_only(phrase) in words for phrase in phrases)


def is_private(text):
    """C4: a tanker comes from the water board unless the message says "private"."""
    return has_any(words_only(text), PRIVATE)


def read_message(text):
    """The meaning of one message, or None."""
    words = words_only(text)
    if words in map(words_only, YES):
        return Meaning("yes")
    if words in map(words_only, NO):
        return Meaning("no")
    if has_any(words, NOT):
        return None

    feet = read_feet(text)
    found = []
    if feet:
        clear = len(feet) == 1 and feet[0] is not None
        found.append(Meaning("level", feet=feet[0]) if clear else None)
    if has_any(words, TANKER) and has_any(words, CAME):
        found.append(Meaning("arrived", litres=read_litres(text)))
    elif has_any(words, BOOKED):
        found.append(Meaning("booked"))
    if has_any(words, TAP) and has_any(words, CAME):
        found.append(Meaning("tap"))
    if has_any(words, FINISHED):
        found.append(Meaning("finished"))
    return found[0] if len(found) == 1 else None


def read_feet(text):
    """M4: every water level in the text, in feet. An impossible one, like 4 feet 14 inches, is None."""
    number = r"(?<![\d.,-])(-?\d+(?:\.\d+)?)\s*"
    feet, inches = f"(?:{tidy(FEET)})(?![a-z])", f"(?:{tidy(INCHES)})(?![a-z])"
    levels = []
    for whole, part in re.findall(rf"{number}{feet}(?:\s*(\d+(?:\.\d+)?)\s*(?:{inches}|in\b))?", tidy(text)):
        inch = float(part or 0)
        levels.append(float(whole) + inch / 12 if inch < 12 else None)
    if not levels:
        levels = [float(inch) / 12 for inch in re.findall(number + inches, tidy(text))]
    return levels


def read_litres(text):
    """M5: the litres of a tanker, or None when the text does not say, or gives two sizes."""
    sizes = set()
    pattern = rf"(?<![\d.,-])(\d{{1,3}}(?:,\d{{2,3}})+|\d+)(?!\d|\.\d)(?:\s*({tidy(THOUSAND)})(?![a-z]))?"
    for digits, thousand in re.findall(pattern, tidy(text)):
        litres = int(digits.replace(",", "")) * (1_000 if thousand else 1)
        if SMALLEST_TANKER <= litres <= BIGGEST_TANKER:
            sizes.add(litres)
    return sizes.pop() if len(sizes) == 1 else None
