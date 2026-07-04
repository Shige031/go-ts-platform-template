package postgres

import (
	"context"
	"fmt"
	"net/url"

	"github.com/jackc/pgx/v5/pgxpool"

	"myapp/backend/internal/env"
)

type ConnectionOptions struct {
	MaxConns         int32
	StatementTimeout string
}

func OpenDBConn(ctx context.Context, opts *ConnectionOptions) (*pgxpool.Pool, error) {
	config, err := pgxpool.ParseConfig(sanitizeDatabaseURL(env.Env.DatabaseURL))
	if err != nil {
		return nil, fmt.Errorf("failed to parse database url: %w", err)
	}

	if opts != nil && opts.MaxConns > 0 {
		config.MaxConns = opts.MaxConns
	}

	if config.ConnConfig.RuntimeParams == nil {
		config.ConnConfig.RuntimeParams = make(map[string]string)
	}
	statementTimeout := "30s"
	if opts != nil && opts.StatementTimeout != "" {
		statementTimeout = opts.StatementTimeout
	}
	config.ConnConfig.RuntimeParams["statement_timeout"] = statementTimeout

	pool, err := pgxpool.NewWithConfig(ctx, config)
	if err != nil {
		return nil, fmt.Errorf("failed to create connection pool: %w", err)
	}

	if err := pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	return pool, nil
}

// sanitizeDatabaseURL は Prisma 専用パラメータ（schema など）を除去する。
// Secret Manager の DATABASE_URL は Prisma 向けに ?schema=public を含むが、
// pgx はこのパラメータを認識できないため除去が必要。
func sanitizeDatabaseURL(rawURL string) string {
	u, err := url.Parse(rawURL)
	if err != nil {
		return rawURL
	}
	q := u.Query()
	q.Del("schema")
	u.RawQuery = q.Encode()
	return u.String()
}
