// Package exampleapi は外部 API クライアント実装のテンプレート例。
// 実際の外部サービス向けクライアントを追加する際は、このパッケージの
// client.go / api.go / model.go の構成を参考にする。
package exampleapi

import (
	"context"
	"log/slog"
	"net/http"
	"net/url"
	"time"

	"github.com/hashicorp/go-retryablehttp"
	"github.com/reproio/goerr"
)

// Client は Example API の操作を表すインターフェース。
// 呼び出し側はこのインターフェースに依存することでテスト時に差し替え可能にする。
type Client interface {
	GetWidget(ctx context.Context, input GetWidgetInput) (*GetWidgetOutput, error)
	CreateWidget(ctx context.Context, input CreateWidgetInput) (*CreateWidgetOutput, error)
}

type client struct {
	baseURL    *url.URL
	httpClient *http.Client
}

// New は Example API クライアントを生成する。
// baseURL にはスキーム付きの URL (例: https://api.example.com) を指定する。
func New(baseURL string) (Client, error) {
	u, err := url.Parse(baseURL)
	if err != nil {
		return nil, goerr.Wrap(err, "failed to parse base URL")
	}
	if u.Scheme == "" {
		return nil, goerr.New("base URL must include a scheme (e.g. https://)").
			WithValue("baseURL", baseURL)
	}

	retryClient := retryablehttp.NewClient()
	retryClient.RetryMax = 3
	retryClient.Logger = slog.Default().With("component", "exampleapi-client")

	httpClient := retryClient.StandardClient()
	httpClient.Timeout = 30 * time.Second

	return &client{
		baseURL:    u,
		httpClient: httpClient,
	}, nil
}
