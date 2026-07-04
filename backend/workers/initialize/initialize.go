package initialize

import (
	"context"
	"log"

	"myapp/backend/internal/env"
	"myapp/backend/internal/logger"
)

func Initialize() context.Context {
	traceCtx := logger.NewTraceContext()

	if err := env.InitEnv(); err != nil {
		log.Fatalf("failed to initialize env: %v", err)
	}

	logger.SetupLogger()

	ctx := context.Background()
	ctx = logger.SetTraceContextToContext(ctx, traceCtx)

	return ctx
}
