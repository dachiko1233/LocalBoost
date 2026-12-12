-- name: InsertPaymentEvent :execrows
-- 0 rows affected means this webhook-id was already processed (a retry).
INSERT INTO payment_events (webhook_id, type, payload)
VALUES ($1, $2, $3)
ON CONFLICT (webhook_id) DO NOTHING;

-- name: UpsertSubscription :exec
INSERT INTO subscriptions (subscription_id, customer_id, customer_email, customer_name, product_id,
                           status, amount, currency, next_billing_date, cancelled_at, state_at)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
ON CONFLICT (subscription_id) DO UPDATE
SET customer_id       = EXCLUDED.customer_id,
    customer_email    = EXCLUDED.customer_email,
    customer_name     = EXCLUDED.customer_name,
    product_id        = EXCLUDED.product_id,
    status            = EXCLUDED.status,
    amount            = EXCLUDED.amount,
    currency          = EXCLUDED.currency,
    next_billing_date = EXCLUDED.next_billing_date,
    cancelled_at      = EXCLUDED.cancelled_at,
    state_at          = EXCLUDED.state_at,
    updated_at        = now()
WHERE subscriptions.state_at <= EXCLUDED.state_at;

-- name: MarkLeadsClientByEmail :execrows
-- A paying customer becomes a "client" in the admin, matched on email.
UPDATE leads
SET status = 'client', updated_at = now()
WHERE lower(email) = lower(sqlc.arg(email)::text)
  AND status <> 'client';

-- name: ListSubscriptions :many
SELECT subscription_id, customer_email, customer_name, product_id, status, amount, currency,
       next_billing_date, cancelled_at, created_at, updated_at
FROM subscriptions
ORDER BY updated_at DESC
LIMIT sqlc.arg(lim)::int OFFSET sqlc.arg(off)::int;

-- name: CountSubscriptions :one
SELECT count(*) FROM subscriptions;

-- name: ListPaymentEvents :many
SELECT webhook_id, type, received_at,
       coalesce(payload -> 'data' -> 'customer' ->> 'email', '')::text AS customer_email,
       coalesce(payload -> 'data' ->> 'subscription_id', '')::text     AS subscription_id,
       coalesce(payload -> 'data' ->> 'payment_id', '')::text          AS payment_id
FROM payment_events
ORDER BY received_at DESC
LIMIT sqlc.arg(lim)::int;
