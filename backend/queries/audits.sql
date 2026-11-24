-- name: CreateAudit :one
-- Only place_id, score and issue codes are stored (Google Maps Platform Terms).
INSERT INTO audits (place_id, score, issues, locale, ip_hash)
VALUES ($1, $2, $3, $4, $5)
RETURNING id, created_at;

-- name: GetAudit :one
SELECT id, place_id, score, issues, locale, created_at
FROM audits
WHERE id = $1;
