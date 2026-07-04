package exampleapi

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"time"

	"github.com/reproio/goerr"
)

// GetWidget は GET /v1/widgets/{id} を呼び出して widget 情報を取得する。
func (c *client) GetWidget(ctx context.Context, input GetWidgetInput) (*GetWidgetOutput, error) {
	url := c.baseURL.JoinPath("v1", "widgets", input.WidgetID).String()

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, goerr.Wrap(err, "failed to create request")
	}

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, goerr.Wrap(err, "failed to send request")
	}
	defer func() {
		if cerr := resp.Body.Close(); cerr != nil {
			slog.ErrorContext(ctx, "close response body", slog.Any("error", cerr))
		}
	}()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return nil, goerr.New("unexpected status code: %d, body: %s", resp.StatusCode, string(body))
	}

	var result getWidgetResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, goerr.Wrap(err, "failed to decode response")
	}

	createdAt, err := time.Parse(time.RFC3339, result.Widget.CreatedAt)
	if err != nil {
		return nil, goerr.Wrap(err, "failed to parse created_at")
	}

	return &GetWidgetOutput{
		ID:        result.Widget.ID,
		Name:      result.Widget.Name,
		CreatedAt: createdAt,
	}, nil
}

// CreateWidget は POST /v1/widgets を呼び出して widget を作成する。
func (c *client) CreateWidget(ctx context.Context, input CreateWidgetInput) (*CreateWidgetOutput, error) {
	url := c.baseURL.JoinPath("v1", "widgets").String()

	reqBody := createWidgetRequest{
		Name: input.Name,
	}

	bodyBytes, err := json.Marshal(reqBody)
	if err != nil {
		return nil, goerr.Wrap(err, "failed to marshal request body")
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(bodyBytes))
	if err != nil {
		return nil, goerr.Wrap(err, "failed to create request")
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, goerr.Wrap(err, "failed to send request")
	}
	defer func() {
		if cerr := resp.Body.Close(); cerr != nil {
			slog.ErrorContext(ctx, "close response body", slog.Any("error", cerr))
		}
	}()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, goerr.Wrap(err, "failed to read response body")
	}

	if resp.StatusCode != http.StatusOK {
		return nil, goerr.New("unexpected status code: %d, body: %s", resp.StatusCode, string(respBody))
	}

	var result createWidgetResponse
	if err := json.Unmarshal(respBody, &result); err != nil {
		return nil, goerr.Wrap(err, "failed to decode response")
	}

	return &CreateWidgetOutput{
		ID: result.Widget.ID,
	}, nil
}

// JSON request/response types

type createWidgetRequest struct {
	Name string `json:"name"`
}

type createWidgetResponse struct {
	Widget struct {
		ID string `json:"id"`
	} `json:"widget"`
}

type getWidgetResponse struct {
	Widget struct {
		ID        string `json:"id"`
		Name      string `json:"name"`
		CreatedAt string `json:"created_at"`
	} `json:"widget"`
}
