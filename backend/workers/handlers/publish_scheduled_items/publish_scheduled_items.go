package publishscheduleditems

import (
	"context"
	"log/slog"

	"github.com/reproio/goerr"

	"myapp/backend/internal/db"
)

// PublishScheduledItems は DRAFT ステータスの items を PUBLISHED に更新する。
func PublishScheduledItems(ctx context.Context, q *db.Queries) error {
	slog.InfoContext(ctx, "publish scheduled items started")

	count, err := q.BulkPublishDraftItems(ctx)
	if err != nil {
		return goerr.Wrap(err, "failed to bulk publish draft items")
	}

	slog.InfoContext(ctx, "published items", slog.Int64("count", count))

	slog.InfoContext(ctx, "publish scheduled items finished")
	return nil
}
