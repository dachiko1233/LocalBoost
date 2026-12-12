-- +goose Up
-- Every Dodo Payments webhook we accepted, keyed by the Standard Webhooks "webhook-id".
-- Dodo retries a delivery with the same id, so the primary key makes processing idempotent.
CREATE TABLE payment_events (
    webhook_id  text PRIMARY KEY,
    type        text NOT NULL,
    payload     jsonb NOT NULL,
    received_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX payment_events_received_at_idx ON payment_events (received_at DESC);

-- Current state of each Dodo subscription (one row per subscription, updated by webhooks).
CREATE TABLE subscriptions (
    subscription_id   text PRIMARY KEY,
    customer_id       text NOT NULL,
    customer_email    text NOT NULL,
    customer_name     text NOT NULL,
    product_id        text NOT NULL,
    status            text NOT NULL,
    amount            integer NOT NULL, -- recurring pre-tax amount in the smallest currency unit (cents)
    currency          text NOT NULL,
    next_billing_date timestamptz,
    cancelled_at      timestamptz,
    -- When the state in this row was true; an older event never overwrites a newer state.
    state_at          timestamptz NOT NULL,
    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX subscriptions_updated_at_idx ON subscriptions (updated_at DESC);

-- +goose Down
DROP TABLE subscriptions;
DROP TABLE payment_events;
