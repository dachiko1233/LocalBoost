// Package dodo verifies Dodo Payments webhooks and reads subscriptions from the Dodo API.
//
// Webhooks follow the Standard Webhooks spec (https://www.standardwebhooks.com): the signed content
// is "{webhook-id}.{webhook-timestamp}.{raw body}", signed with HMAC-SHA256 using the base64 key
// after the "whsec_" prefix; "webhook-signature" holds one or more space-separated "v1,<base64>".
package dodo

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"
)

// Tolerance is how far a webhook's timestamp may be from our clock (the Standard Webhooks default).
const Tolerance = 5 * time.Minute

var (
	ErrMissingHeaders = errors.New("missing webhook headers")
	ErrBadTimestamp   = errors.New("webhook timestamp is invalid or too old")
	ErrBadSignature   = errors.New("webhook signature does not match")
)

// DecodeSecret turns a "whsec_<base64>" secret into the HMAC key.
func DecodeSecret(secret string) ([]byte, error) {
	raw := strings.TrimPrefix(strings.TrimSpace(secret), "whsec_")
	key, err := base64.StdEncoding.DecodeString(raw)
	if err != nil || len(key) == 0 {
		return nil, fmt.Errorf("webhook secret must be whsec_ followed by base64")
	}
	return key, nil
}

// Verify checks the Standard Webhooks headers against the raw body.
func Verify(key []byte, h http.Header, body []byte, now time.Time) error {
	id, ts, sigs := h.Get("webhook-id"), h.Get("webhook-timestamp"), h.Get("webhook-signature")
	if id == "" || ts == "" || sigs == "" {
		return ErrMissingHeaders
	}
	sec, err := strconv.ParseInt(ts, 10, 64)
	if err != nil {
		return ErrBadTimestamp
	}
	if d := now.Sub(time.Unix(sec, 0)); d > Tolerance || d < -Tolerance {
		return ErrBadTimestamp
	}

	mac := hmac.New(sha256.New, key)
	mac.Write([]byte(id + "." + ts + "."))
	mac.Write(body)
	want := mac.Sum(nil)

	for _, s := range strings.Fields(sigs) {
		version, sig, ok := strings.Cut(s, ",")
		if !ok || version != "v1" {
			continue
		}
		got, err := base64.StdEncoding.DecodeString(sig)
		if err == nil && hmac.Equal(got, want) {
			return nil
		}
	}
	return ErrBadSignature
}

// Sign returns a "v1,<base64>" signature; used by tests and local tooling.
func Sign(key []byte, id string, ts int64, body []byte) string {
	mac := hmac.New(sha256.New, key)
	mac.Write([]byte(id + "." + strconv.FormatInt(ts, 10) + "."))
	mac.Write(body)
	return "v1," + base64.StdEncoding.EncodeToString(mac.Sum(nil))
}

// Event is the envelope of every Dodo webhook.
type Event struct {
	BusinessID string          `json:"business_id"`
	Type       string          `json:"type"`
	Timestamp  time.Time       `json:"timestamp"`
	Data       json.RawMessage `json:"data"`
}

// Customer is the customer object Dodo attaches to subscriptions and payments.
type Customer struct {
	CustomerID string `json:"customer_id"`
	Email      string `json:"email"`
	Name       string `json:"name"`
}

// Subscription holds the fields we keep from Dodo's SubscriptionResponse.
type Subscription struct {
	SubscriptionID        string     `json:"subscription_id"`
	Status                string     `json:"status"`
	ProductID             string     `json:"product_id"`
	Customer              Customer   `json:"customer"`
	RecurringPreTaxAmount int        `json:"recurring_pre_tax_amount"`
	Currency              string     `json:"currency"`
	NextBillingDate       *time.Time `json:"next_billing_date"`
	CancelledAt           *time.Time `json:"cancelled_at"`
}

// Complete reports whether the subscription has the fields we need to store it.
func (s Subscription) Complete() bool {
	return s.SubscriptionID != "" && s.Status != "" && s.Customer.Email != ""
}
