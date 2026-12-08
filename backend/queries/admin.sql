-- name: CreateAdminSession :exec
INSERT INTO admin_sessions (id, expires_at)
VALUES ($1, $2);

-- name: GetAdminSession :one
SELECT id, expires_at, created_at
FROM admin_sessions
WHERE id = $1 AND expires_at > now();

-- name: DeleteAdminSession :exec
DELETE FROM admin_sessions
WHERE id = $1;

-- name: DeleteExpiredAdminSessions :exec
DELETE FROM admin_sessions
WHERE expires_at <= now();
