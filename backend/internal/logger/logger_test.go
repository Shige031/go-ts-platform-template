package logger

import (
	"bytes"
	"context"
	"encoding/json"
	"log/slog"
	"testing"
)

func TestCtxHandler_AddsSeverity(t *testing.T) {
	tests := []struct {
		name    string
		logFn   func(*slog.Logger)
		wantSev string
	}{
		{"debug", func(l *slog.Logger) { l.Debug("msg") }, "DEBUG"},
		{"info", func(l *slog.Logger) { l.Info("msg") }, "INFO"},
		{"warn", func(l *slog.Logger) { l.Warn("msg") }, "WARNING"},
		{"error", func(l *slog.Logger) { l.Error("msg") }, "ERROR"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := captureJSON(t, tt.logFn)
			if got["severity"] != tt.wantSev {
				t.Errorf("severity = %v, want %q", got["severity"], tt.wantSev)
			}
		})
	}
}

func TestCtxHandler_WithTraceContext(t *testing.T) {
	tc := NewTraceContext()
	tc.Command = "test-command"
	ctx := SetTraceContextToContext(context.Background(), tc)

	got := captureJSON(t, func(l *slog.Logger) { l.InfoContext(ctx, "msg") })

	if got["trace_id"] != tc.TraceID {
		t.Errorf("trace_id = %v, want %q", got["trace_id"], tc.TraceID)
	}
	if got["command"] != "test-command" {
		t.Errorf("command = %v, want %q", got["command"], "test-command")
	}
}

func TestCtxHandler_SkipsEmptyCommand(t *testing.T) {
	tc := NewTraceContext()
	// Command is intentionally empty
	ctx := SetTraceContextToContext(context.Background(), tc)

	got := captureJSON(t, func(l *slog.Logger) { l.InfoContext(ctx, "msg") })

	if _, ok := got["command"]; ok {
		t.Errorf("command should not be present when empty, got %v", got["command"])
	}
}

func TestCtxHandler_WithoutTraceContext(t *testing.T) {
	got := captureJSON(t, func(l *slog.Logger) { l.Info("msg") })

	if _, ok := got["trace_id"]; ok {
		t.Errorf("trace_id should not be present without TraceContext")
	}
	if _, ok := got["command"]; ok {
		t.Errorf("command should not be present without TraceContext")
	}
}

// captureJSON は ctxHandler を通じたログ出力を JSON として返すテストヘルパー。
func captureJSON(t *testing.T, fn func(l *slog.Logger)) map[string]any {
	t.Helper()

	var buf bytes.Buffer
	inner := slog.NewJSONHandler(&buf, &slog.HandlerOptions{
		Level:       slog.LevelDebug,
		ReplaceAttr: replaceAttrForCloudLogging,
	})
	h := &ctxHandler{Handler: inner}
	l := slog.New(h)
	fn(l)
	var m map[string]any
	if err := json.Unmarshal(buf.Bytes(), &m); err != nil {
		t.Fatalf("failed to unmarshal log output: %v\nbuf: %s", err, buf.String())
	}
	return m
}
