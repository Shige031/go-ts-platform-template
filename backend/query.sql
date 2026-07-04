-- name: ListItems :many
SELECT *
FROM items
ORDER BY created_at DESC;

-- name: GetItem :one
SELECT *
FROM items
WHERE id = $1;

-- name: CreateItem :one
INSERT INTO items (name, description, updated_at)
VALUES ($1, $2, NOW())
RETURNING *;

-- name: UpdateItemStatus :execrows
UPDATE items
SET status = sqlc.arg(status), updated_at = NOW()
WHERE id = sqlc.arg(id);

-- name: DeleteItem :execrows
DELETE FROM items
WHERE id = $1;

-- name: BulkPublishDraftItems :execrows
UPDATE items
SET status = 'PUBLISHED', updated_at = NOW()
WHERE status = 'DRAFT';
