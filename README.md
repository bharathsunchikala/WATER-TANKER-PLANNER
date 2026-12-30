# Water Tanker Planner

Tells an apartment when its water will run out, and by when it must book a tanker.

Many apartments in Hyderabad notice too late that the sump (the underground water tank) is empty, and then pay high private tanker rates. This project answers one question: **when will our water finish, and by when must we book?**

> This is a personal project. It is not an official HMWSSB service.

## Where it stands

| Stage | What it adds | Status |
|---|---|---|
| 1 | Forecast with tests | Done |
| 2 | Website with a "try it" box | Built and tested, not yet on a public server |
| 3 | WhatsApp messages from the watchman, and alerts | Next |
| 4 | Admin pages and a public accuracy page | Planned |
| 5 | Public tanker data for the area | Planned |
| 6 | Telugu and Hindi voice notes | Planned |

There is no live website yet.

## Try it on your own computer

With Docker:

1. Copy `.env.example` to `.env` and set `POSTGRES_PASSWORD`.
2. Run `docker compose up --detach --build`.
3. Open http://localhost.

The page shows a made-up demo building. You are the watchman: tap "sump lo 4 feet neellu unnayi" and "yes", and the water falls to 4 feet.

Without Docker you need Python 3.14 and Node 24. Set up Python as described under "Run the tests", then:

```
cd website
npm ci
npm run build
cd ..
.venv\Scripts\python -m uvicorn app.api:create_app --factory
```

Open http://127.0.0.1:8000. The demo needs no database and no AI key.

To add a real building, run `docker compose exec app python -m app.setup_building --help`. It prints a private link for the residents.

## See the forecast in the terminal

```
python -m app.demo
```

It prints the forecast for a made-up demo building with 6 feet of water, and what each message would change:

```
Message                      Water now   Time left  Book within   The screen says
6 feet (the start)            40,776 L      70.7 h       28.7 h   Book by 5:30 AM tomorrow
4 feet                        27,184 L      43.5 h        1.5 h   Book by 2:00 AM today
4 feet, then a tanker         37,176 L      63.5 h       21.5 h   Book by 10:00 PM today
Water finished                 5,437 L       0.0 h        0.0 h   Water finished. Book now
```

## How the forecast works

1. The watchman reports the water level, tanker bookings, tanker arrivals and tap water.
2. The water used between two levels is what was there, plus what tankers brought, minus what is left. If tap water came in between, that stretch is skipped, because nobody knows how much came.
3. The use is spread over whole days. The typical day is the median of the last 7 good days.
4. The run-out time is always a range, from a high-use day to a low-use day.
5. The delivery delay comes from this apartment's own bookings and arrivals. Until 5 are recorded, it is 48 hours.
6. Book-by time = run-out time - delivery delay - 12 hours to be safe.

There is no machine learning. Every rule has a number and a test. The rules are in [SPEC.md](SPEC.md), section 4.

## The code

| File | What it does |
|---|---|
| [app/forecast.py](app/forecast.py) | The forecast, in plain functions |
| [app/main_line.py](app/main_line.py) | Picks the one line the screen shows |
| [app/messages.py](app/messages.py) | Reads a message with simple rules, in Telugu, Hindi, English or a mix |
| [app/ai_reader.py](app/ai_reader.py) | Asks Claude Haiku when the simple rules can't read a message |
| [app/conversation.py](app/conversation.py) | Answers a message, and saves only after "yes" |
| [app/texts.py](app/texts.py) | Every sentence in 3 languages, and how times and numbers look |
| [app/screen.py](app/screen.py) | What the website draws |
| [app/limits.py](app/limits.py) | Limits for visitors |
| [app/api.py](app/api.py) | The web addresses |
| [app/database.py](app/database.py), [app/schema.sql](app/schema.sql) | The database, in plain SQL |
| [app/setup_building.py](app/setup_building.py) | Command that adds a building |
| [app/demo.py](app/demo.py) | The made-up demo building |
| [website/](website/) | The website, in React |
| [compose.yml](compose.yml), [Dockerfile](Dockerfile), [Caddyfile](Caddyfile) | The server |
| [tests/](tests/) | The tests, named after the rules |

A message goes this way: `api.py` receives it, `conversation.py` answers it with `messages.py` and `forecast.py`, and `screen.py` turns the new forecast into the drawing.

## Run the tests

On Windows:

```
py -3.14 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m pytest
```

On Mac or Linux, use `python3.14 -m venv .venv` and `.venv/bin/python` instead.

The database tests are skipped unless `TEST_DATABASE_URL` points to an empty PostgreSQL database whose name ends with "test".

GitHub runs all tests after every upload, starts the whole server, and searches the history for passwords and keys.

The font is [Anek](https://github.com/EkType/Anek), under the SIL Open Font License.
