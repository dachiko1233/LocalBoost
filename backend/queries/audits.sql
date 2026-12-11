-- name: CreateAudit :one
-- From Google only place_id, score and issue codes are stored (Google Maps Platform Terms).
-- typed_name / typed_city are what the visitor typed themselves.
INSERT INTO audits (place_id, score, issues, locale, ip_hash, typed_name, typed_city)
VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING id, created_at;

-- name: GetAudit :one
SELECT id, place_id, score, issues, locale, created_at
FROM audits
WHERE id = $1;

-- name: ListAudits :many
SELECT id, place_id, score, issues, locale, typed_name, typed_city, created_at
FROM audits
ORDER BY created_at DESC
LIMIT sqlc.arg(lim)::int OFFSET sqlc.arg(off)::int;

-- name: CountAudits :one
SELECT count(*) FROM audits;
