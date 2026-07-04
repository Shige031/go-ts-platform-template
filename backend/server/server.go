package server

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"sync"
	"time"

	"myapp/backend/internal/env"
	"myapp/backend/internal/logger"
	"myapp/backend/internal/postgres"
	"myapp/backend/server/api"
)

const (
	ShutdownTimeout   = 30 * time.Second
	ReadHeaderTimeout = 5 * time.Second
)

func StartServer(ctx context.Context) error {
	if err := env.InitEnv(); err != nil {
		return fmt.Errorf("failed to init env: %w", err)
	}
	logger.SetupLogger()

	port := env.Env.Port

	pool, err := postgres.OpenDBConn(ctx, nil)
	if err != nil {
		return fmt.Errorf("failed to open db connection: %w", err)
	}
	defer pool.Close()
	slog.InfoContext(ctx, "database connected")

	apiServer := api.NewServer(pool, env.Env.MaxRequestConcurrency)
	mux := http.NewServeMux()
	apiServer.RegisterRoutes(mux)

	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           api.AccessLogMiddleware(api.RecoverMiddleware(api.TraceMiddleware(mux))),
		ReadHeaderTimeout: ReadHeaderTimeout,
	}

	idleConnsClosed := make(chan struct{})
	var closeOnce sync.Once
	closeChannel := func() {
		closeOnce.Do(func() {
			close(idleConnsClosed)
		})
	}

	go func() {
		<-ctx.Done()
		slog.InfoContext(ctx, "server shutting down")
		shutdownCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), ShutdownTimeout)
		defer cancel()

		if err := srv.Shutdown(shutdownCtx); err != nil {
			slog.ErrorContext(ctx, "failed to shutdown server", slog.Any("error", err))
		}
		closeChannel()
	}()

	slog.InfoContext(ctx, "server listening", slog.String("port", port))
	if err := srv.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
		closeChannel()
		return fmt.Errorf("failed to start server: %w", err)
	}

	<-idleConnsClosed
	slog.InfoContext(ctx, "waiting for background tasks to finish")
	waitDone := make(chan struct{})
	go func() {
		if err := apiServer.Wait(); err != nil {
			slog.ErrorContext(ctx, "background task error", slog.Any("error", err))
		}
		close(waitDone)
	}()
	select {
	case <-waitDone:
		slog.InfoContext(ctx, "all background tasks finished")
	case <-time.After(ShutdownTimeout):
		slog.WarnContext(ctx, "background tasks did not finish in time, forcing shutdown")
	}
	slog.InfoContext(ctx, "server stopped")
	return nil
}
