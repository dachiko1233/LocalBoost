-- name: ListLeads :many
-- Empty status means "all"; empty search means "no text filter".
SELECT l.id, l.source, l.name, l.business_name, l.email, l.phone, l.status, l.locale, l.created_at,
       a.score AS audit_score
FROM leads l
LEFT JOIN audits a ON a.id = l.audit_id
WHERE (sqlc.arg(status)::text = '' OR l.status = sqlc.arg(status)::text)
  AND (sqlc.arg(search)::text = ''
       OR l.name ILIKE '%' || sqlc.arg(search)::text || '%'
       OR l.business_name ILIKE '%' || sqlc.arg(search)::text || '%'
       OR l.email ILIKE '%' || sqlc.arg(search)::text || '%'
       OR l.phone ILIKE '%' || sqlc.arg(search)::text || '%')
ORDER BY l.created_at DESC
LIMIT sqlc.arg(lim)::int OFFSET sqlc.arg(off)::int;

-- name: CountLeads :one
SELECT count(*)
FROM leads l
WHERE (sqlc.arg(status)::text = '' OR l.status = sqlc.arg(status)::text)
  AND (sqlc.arg(search)::text = ''
       OR l.name ILIKE '%' || sqlc.arg(search)::text || '%'
       OR l.business_name ILIKE '%' || sqlc.arg(search)::text || '%'
       OR l.email ILIKE '%' || sqlc.arg(search)::text || '%'
       OR l.phone ILIKE '%' || sqlc.arg(search)::text || '%');

-- name: CountLeadsByStatus :many
SELECT status, count(*) AS total
FROM leads
GROUP BY status;

-- name: GetLead :one
SELECT l.id, l.source, l.audit_id, l.name, l.business_name, l.email, l.phone, l.message, l.locale,
       l.consent, l.consent_at, l.status, l.notes, l.created_at, l.updated_at,
       a.place_id AS audit_place_id, a.score AS audit_score, a.issues AS audit_issues,
       a.created_at AS audit_created_at
FROM leads l
LEFT JOIN audits a ON a.id = l.audit_id
WHERE l.id = $1;

-- name: UpdateLead :one
-- NULL arguments keep the current value.
UPDATE leads
SET status     = coalesce(sqlc.narg(status)::text, status),
    notes      = coalesce(sqlc.narg(notes)::text, notes),
    updated_at = now()
WHERE id = sqlc.arg(id)
RETURNING id, status, notes, updated_at;

-- name: DeleteLead :execrows
DELETE FROM leads
WHERE id = $1;

-- name: ExportLeads :many
SELECT l.id, l.created_at, l.source, l.status, l.name, l.business_name, l.email, l.phone, l.message,
       l.locale, l.notes, a.score AS audit_score, a.place_id AS audit_place_id
FROM leads l
LEFT JOIN audits a ON a.id = l.audit_id
ORDER BY l.created_at DESC;
