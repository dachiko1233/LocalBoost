-- +goose Up
-- audits: no Google Places content is stored, only place_id, score and issue codes.
CREATE TABLE audits (
    id         uuid PRIMARY KEY DEFAULT uuidv7(),
    place_id   text NOT NULL,
    score      smallint NOT NULL CHECK (score BETWEEN 0 AND 100),
    issues     text[] NOT NULL DEFAULT '{}',
    locale     text NOT NULL CHECK (locale IN ('en', 'el', 'ru')),
    ip_hash    text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX audits_created_at_idx ON audits (created_at);

CREATE TABLE leads (
    id            uuid PRIMARY KEY DEFAULT uuidv7(),
    source        text NOT NULL CHECK (source IN ('audit', 'contact')),
    audit_id      uuid REFERENCES audits (id) ON DELETE SET NULL,
    name          text NOT NULL,
    business_name text,
    email         text NOT NULL,
    phone         text,
    message       text,
    locale        text NOT NULL CHECK (locale IN ('en', 'el', 'ru')),
    consent       boolean NOT NULL CHECK (consent),
    consent_at    timestamptz NOT NULL,
    status        text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'client', 'lost')),
    notes         text,
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX leads_status_created_at_idx ON leads (status, created_at DESC);

CREATE TABLE admin_sessions (
    id         text PRIMARY KEY, -- hash of the random session token
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX admin_sessions_expires_at_idx ON admin_sessions (expires_at);

-- +goose Down
DROP TABLE admin_sessions;
DROP TABLE leads;
DROP TABLE audits;
