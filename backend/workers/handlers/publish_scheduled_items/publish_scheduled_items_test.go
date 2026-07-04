package publishscheduleditems

import (
	"context"
	"testing"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"myapp/backend/internal/db"
	"myapp/backend/internal/testhelper"
)

func createTestItem(t *testing.T, pool *pgxpool.Pool, status string) uuid.UUID {
	t.Helper()

	id := uuid.New()
	_, err := pool.Exec(context.Background(),
		`INSERT INTO items (id, name, status, updated_at) VALUES ($1, $2, $3, NOW())`,
		id, "test item "+id.String(), status)
	require.NoError(t, err)

	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), `DELETE FROM items WHERE id = $1`, id)
	})

	return id
}

func itemStatus(t *testing.T, pool *pgxpool.Pool, id uuid.UUID) string {
	t.Helper()

	var status string
	err := pool.QueryRow(context.Background(), `SELECT status FROM items WHERE id = $1`, id).Scan(&status)
	require.NoError(t, err)
	return status
}

func TestPublishScheduledItems(t *testing.T) {
	pool := testhelper.SetupTestDB(t)
	ctx := context.Background()

	t.Run("対象itemが0件でもエラーにならず正常終了する", func(t *testing.T) {
		q := db.New(pool)
		err := PublishScheduledItems(ctx, q)
		require.NoError(t, err)
	})

	t.Run("DRAFTのitemがPUBLISHEDに更新される", func(t *testing.T) {
		itemID := createTestItem(t, pool, "DRAFT")

		q := db.New(pool)
		err := PublishScheduledItems(ctx, q)
		require.NoError(t, err)

		assert.Equal(t, "PUBLISHED", itemStatus(t, pool, itemID))
	})

	t.Run("ARCHIVEDのitemは更新されない", func(t *testing.T) {
		itemID := createTestItem(t, pool, "ARCHIVED")

		q := db.New(pool)
		err := PublishScheduledItems(ctx, q)
		require.NoError(t, err)

		assert.Equal(t, "ARCHIVED", itemStatus(t, pool, itemID))
	})
}
