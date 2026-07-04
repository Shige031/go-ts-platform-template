package main

import (
	"context"
	"flag"
	"log/slog"

	"github.com/google/subcommands"

	"myapp/backend/internal/db"
	"myapp/backend/internal/logger"
	"myapp/backend/internal/postgres"
	publishscheduleditems "myapp/backend/workers/handlers/publish_scheduled_items"
)

type PublishScheduledItems struct{}

func (*PublishScheduledItems) Name() string     { return "publish-scheduled-items" }
func (*PublishScheduledItems) Synopsis() string { return "Publish items that are still in DRAFT" }
func (*PublishScheduledItems) Usage() string {
	return `publish-scheduled-items:
  Update item status from DRAFT to PUBLISHED.
`
}
func (*PublishScheduledItems) SetFlags(_ *flag.FlagSet) {}

func (c *PublishScheduledItems) Execute(ctx context.Context, _ *flag.FlagSet, _ ...interface{}) subcommands.ExitStatus {
	ctx = logger.SetCommandToContext(ctx, c.Name())
	defer logger.LogCommandFinished(ctx)

	pool, err := postgres.OpenDBConn(ctx, &postgres.ConnectionOptions{})
	if err != nil {
		slog.ErrorContext(ctx, "failed to open db connection", slog.Any("error", err))
		return subcommands.ExitFailure
	}
	defer pool.Close()

	q := db.New(pool)

	if err := publishscheduleditems.PublishScheduledItems(ctx, q); err != nil {
		slog.ErrorContext(ctx, "failed to publish scheduled items", slog.Any("error", err))
		return subcommands.ExitFailure
	}

	return subcommands.ExitSuccess
}
