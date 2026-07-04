package testhelper

import (
	"context"
	"fmt"
	"os"
	"testing"

	"github.com/jackc/pgx/v5"

	"myapp/backend/internal/testhelper"
)

// 全ワーカーテストパッケージで共有するアドバイザリロックID。
// パッケージ並列実行時に各テストがテーブル全体を操作するフィクスチャを扱うため、
// パッケージ間の DB 操作を直列化することで競合を防ぐ。
const advisoryLockID = 738429

// RunWithDBLock は PostgreSQL のアドバイザリロックを取得してからテストを実行する。
// 各テストパッケージの TestMain から呼び出すことで、パッケージ間の DB 操作を直列化する。
func RunWithDBLock(m *testing.M) int {
	ctx := context.Background()

	conn, err := pgx.Connect(ctx, testhelper.TestDatabaseURL())
	if err != nil {
		fmt.Fprintf(os.Stderr, "failed to connect to test database for advisory lock: %v\n", err)
		return 1
	}
	defer func() { _ = conn.Close(ctx) }()

	// セッションレベルのアドバイザリロックを取得（他パッケージが完了するまでブロック）
	if _, err := conn.Exec(ctx, "SELECT pg_advisory_lock($1)", advisoryLockID); err != nil {
		fmt.Fprintf(os.Stderr, "failed to acquire advisory lock: %v\n", err)
		return 1
	}

	code := m.Run()

	_, _ = conn.Exec(ctx, "SELECT pg_advisory_unlock($1)", advisoryLockID)

	return code
}
