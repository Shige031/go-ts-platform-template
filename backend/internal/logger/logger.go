package logger

import (
	"context"
	"log/slog"
	"os"
	"time"

	"github.com/google/uuid"

	"myapp/backend/internal/env"
)

type ctxKey string

const traceContextKey ctxKey = "trace_context"

type TraceContext struct {
	TraceID string
	StartAt time.Time
	Command string
}

func NewTraceContext() TraceContext {
	return TraceContext{
		TraceID: uuid.New().String(),
		StartAt: time.Now(),
	}
}

func SetTraceContextToContext(ctx context.Context, tc TraceContext) context.Context {
	return context.WithValue(ctx, traceContextKey, tc)
}

func GetTraceContextFromContext(ctx context.Context) (TraceContext, bool) {
	tc, ok := ctx.Value(traceContextKey).(TraceContext)
	return tc, ok
}

func SetCommandToContext(ctx context.Context, cmd string) context.Context {
	tc, ok := GetTraceContextFromContext(ctx)
	if !ok {
		return ctx
	}
	tc.Command = cmd
	return SetTraceContextToContext(ctx, tc)
}

func LogCommandFinished(ctx context.Context) {
	tc, ok := GetTraceContextFromContext(ctx)
	if !ok {
		return
	}
	elapsed := time.Since(tc.StartAt).Milliseconds()
	slog.InfoContext(ctx, "command finished", slog.Int64("elapsed_ms", elapsed))
}

type ctxHandler struct {
	slog.Handler
}

func (h *ctxHandler) WithAttrs(attrs []slog.Attr) slog.Handler {
	return &ctxHandler{Handler: h.Handler.WithAttrs(attrs)}
}

func (h *ctxHandler) WithGroup(name string) slog.Handler {
	return &ctxHandler{Handler: h.Handler.WithGroup(name)}
}

func (h *ctxHandler) Handle(ctx context.Context, r slog.Record) error {
	if tc, ok := GetTraceContextFromContext(ctx); ok {
		r.AddAttrs(slog.String("trace_id", tc.TraceID))
		if tc.Command != "" {
			r.AddAttrs(slog.String("command", tc.Command))
		}
	}
	return h.Handler.Handle(ctx, r)
}

func SetupLogger() {
	logLevel := slog.LevelInfo
	if env.Env.AppEnv == env.LOCAL {
		logLevel = slog.LevelDebug
	}

	var h slog.Handler = slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
		AddSource:   true,
		Level:       logLevel,
		ReplaceAttr: replaceAttrForCloudLogging,
	})

	h = &ctxHandler{Handler: h}
	slog.SetDefault(slog.New(h))
}

func levelToSeverity(l slog.Level) string {
	switch {
	case l >= slog.LevelError:
		return "ERROR"
	case l >= slog.LevelWarn:
		return "WARNING"
	case l >= slog.LevelInfo:
		return "INFO"
	default:
		return "DEBUG"
	}
}

func replaceAttrForCloudLogging(groups []string, a slog.Attr) slog.Attr {
	if len(groups) > 0 {
		return a
	}
	switch a.Key {
	case slog.LevelKey:
		return slog.Attr{Key: "severity", Value: slog.StringValue(levelToSeverity(a.Value.Any().(slog.Level)))}
	case slog.MessageKey:
		return slog.Attr{Key: "message", Value: a.Value}
	}
	return a
}
