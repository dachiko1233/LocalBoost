package dodo

import (
	"bytes"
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

// CheckoutRequest is the subset of POST /checkouts we use: one product, and where to send the
// customer after paying (return) or when they go back (cancel).
type CheckoutRequest struct {
	ProductID string
	ReturnURL string
	CancelURL string
}

// CreateCheckout creates a hosted checkout session and returns its checkout_url.
func (c *Client) CreateCheckout(ctx context.Context, r CheckoutRequest) (string, error) {
	payload, err := json.Marshal(map[string]any{
		"product_cart": []map[string]any{{"product_id": r.ProductID, "quantity": 1}},
		"return_url":   r.ReturnURL,
		"cancel_url":   r.CancelURL,
	})
	if err != nil {
		return "", err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.baseURL+"/checkouts", bytes.NewReader(payload))
	if err != nil {
		return "", err
	}
	req.Header.Set("Authorization", "Bearer "+c.apiKey)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")
	res, err := c.http.Do(req)
	if err != nil {
		return "", fmt.Errorf("dodo: create checkout: %w", err)
	}
	defer func() { _ = res.Body.Close() }()
	body, err := io.ReadAll(io.LimitReader(res.Body, 1<<20))
	if err != nil {
		return "", fmt.Errorf("dodo: read checkout: %w", err)
	}
	if res.StatusCode < 200 || res.StatusCode > 299 {
		return "", fmt.Errorf("dodo: create checkout: HTTP %d: %.300s", res.StatusCode, body)
	}
	var out struct {
		SessionID   string  `json:"session_id"`
		CheckoutURL *string `json:"checkout_url"`
	}
	if err := json.Unmarshal(body, &out); err != nil {
		return "", fmt.Errorf("dodo: decode checkout: %w", err)
	}
	if out.CheckoutURL == nil || !strings.HasPrefix(*out.CheckoutURL, "https://") {
		return "", fmt.Errorf("dodo: checkout %s has no checkout_url", out.SessionID)
	}
	return *out.CheckoutURL, nil
}
