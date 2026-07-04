package server

import (
	"context"
	"net/http"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"myapp/backend/internal/testhelper"
)

func TestStartServer_GracefulShutdown(t *testing.T) {
	pool := testhelper.SetupTestDB(t)
	_ = pool

	t.Setenv("APP_ENV", "local")
	t.Setenv("DATABASE_URL", testhelper.TestDatabaseURL())
	t.Setenv("PORT", "18080")

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	serverErrCh := make(chan error, 1)
	go func() {
		serverErrCh <- StartServer(ctx)
	}()

	time.Sleep(100 * time.Millisecond)

	select {
	case err := <-serverErrCh:
		t.Fatalf("server should not return an error: %v", err)
	default:
	}

	resp, err := http.Get("http://localhost:18080/health")
	require.NoError(t, err)
	defer resp.Body.Close()
	assert.Equal(t, http.StatusOK, resp.StatusCode)

	cancel()

	select {
	case err := <-serverErrCh:
		require.NoError(t, err, "server should shutdown gracefully")
	case <-time.After(ShutdownTimeout + 100*time.Millisecond):
		t.Fatal("server did not shutdown within timeout")
	}
}
