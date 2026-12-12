package dodo

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

// Base URLs of the Dodo Payments API. Test keys only work on test, live keys only on live.
const (
	TestBaseURL = "https://test.dodopayments.com"
	LiveBaseURL = "https://live.dodopayments.com"
)

// Client reads from the Dodo Payments API with a secret API key.
type Client struct {
	baseURL string
	apiKey  string
	http    *http.Client
}

func NewClient(apiKey, baseURL string) *Client {
	return &Client{baseURL: strings.TrimRight(baseURL, "/"), apiKey: apiKey, http: &http.Client{Timeout: 10 * time.Second}}
}

// GetSubscription returns the current state of a subscription (GET /subscriptions/{id}).
func (c *Client) GetSubscription(ctx context.Context, id string) (Subscription, error) {
	var s Subscription
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.baseURL+"/subscriptions/"+url.PathEscape(id), nil)
	if err != nil {
		return s, err
	}
	req.Header.Set("Authorization", "Bearer "+c.apiKey)
	req.Header.Set("Accept", "application/json")
	res, err := c.http.Do(req)
	if err != nil {
		return s, fmt.Errorf("dodo: get subscription: %w", err)
	}
	defer func() { _ = res.Body.Close() }()
	body, err := io.ReadAll(io.LimitReader(res.Body, 1<<20))
	if err != nil {
		return s, fmt.Errorf("dodo: read subscription: %w", err)
	}
	if res.StatusCode != http.StatusOK {
		// The body is Dodo's {code, message}; it never contains our key.
		return s, fmt.Errorf("dodo: get subscription: HTTP %d: %.200s", res.StatusCode, body)
	}
	if err := json.Unmarshal(body, &s); err != nil {
		return s, fmt.Errorf("dodo: decode subscription: %w", err)
	}
	return s, nil
}
