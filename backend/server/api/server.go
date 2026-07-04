package api

import (
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/sync/errgroup"

	"myapp/backend/internal/db"
)

type Server struct {
	pool    *pgxpool.Pool
	queries *db.Queries
	eg      errgroup.Group
}

func NewServer(pool *pgxpool.Pool, maxRequestConcurrency int64) *Server {
	s := &Server{
		pool:    pool,
		queries: db.New(pool),
	}
	s.eg.SetLimit(int(maxRequestConcurrency))
	return s
}

// Wait はハンドラから起動した非同期処理の完了を待つ。
// graceful shutdown 時に server 側から呼び出す。
func (s *Server) Wait() error {
	return s.eg.Wait()
}
