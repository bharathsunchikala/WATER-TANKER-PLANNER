-- The tables. Running this file again changes nothing that is already there.

CREATE TABLE IF NOT EXISTS buildings (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code text NOT NULL UNIQUE, -- the random part of the residents' private link
    name text NOT NULL, -- only for the committee, never on a public page (S8)
    label text NOT NULL, -- what the public may read, like "real building" (A1)
    full_litres double precision NOT NULL CHECK (full_litres BETWEEN 500 AND 1000000),
    full_depth_ft double precision NOT NULL CHECK (full_depth_ft BETWEEN 1 AND 50),
    pump_limit_share double precision NOT NULL DEFAULT 0.10 CHECK (pump_limit_share BETWEEN 0 AND 0.9),
    flats integer NOT NULL CHECK (flats > 0)
);

-- The confirmed messages. Levels are kept in feet, so a better measured sump size also corrects old levels.
CREATE TABLE IF NOT EXISTS events (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    building_id integer NOT NULL REFERENCES buildings ON DELETE CASCADE,
    kind text NOT NULL CHECK (kind IN ('level', 'finished', 'booked', 'arrived', 'tap')),
    time timestamptz NOT NULL,
    feet double precision,
    litres double precision,
    CHECK (CASE WHEN kind = 'level' THEN feet IS NOT NULL AND feet >= 0 ELSE feet IS NULL END),
    CHECK (CASE WHEN kind = 'arrived' THEN litres IS NOT NULL AND litres > 0 ELSE litres IS NULL END)
);

CREATE INDEX IF NOT EXISTS events_of_a_building ON events (building_id, time);
