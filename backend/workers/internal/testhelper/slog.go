package testhelper

import (
	"bytes"
	"log/slog"
	"strings"
	"sync"
	"testing"
)

// SlogCapture はテスト実行中に slog.Default() が出力したログを集積する。
// `Contains(level, message)` 等でアサートに使う。
// slog.SetDefault はプロセスグローバルのため、本ヘルパを使うテストは t.Parallel してはいけない。
type SlogCapture struct {
	mu  sync.Mutex
	buf *bytes.Buffer
}

// CaptureSlog は slog.Default() を差し替え、ログをメモリバッファに集積する。
// t.Cleanup で元のデフォルトに戻す。
func CaptureSlog(t *testing.T) *SlogCapture {
	t.Helper()

	cap := &SlogCapture{buf: &bytes.Buffer{}}

	// JSONHandler を使い、Level=Debug 以上を全てキャプチャ。
	handler := slog.NewJSONHandler(cap.buf, &slog.HandlerOptions{Level: slog.LevelDebug})

	old := slog.Default()
	slog.SetDefault(slog.New(handler))
	t.Cleanup(func() {
		slog.SetDefault(old)
	})

	return cap
}

// Output は現時点でバッファに書き込まれている生ログを返す。
func (c *SlogCapture) Output() string {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.buf.String()
}

// ContainsLevelAndMessage は指定 level かつ指定 message を含む行がバッファに存在するかを返す。
// message は部分一致。level は slog の level 文字列（"INFO", "WARN", "ERROR" 等）。
func (c *SlogCapture) ContainsLevelAndMessage(level, message string) bool {
	c.mu.Lock()
	defer c.mu.Unlock()

	for _, line := range strings.Split(c.buf.String(), "\n") {
		if line == "" {
			continue
		}
		if strings.Contains(line, `"level":"`+level+`"`) && strings.Contains(line, message) {
			return true
		}
	}
	return false
}
