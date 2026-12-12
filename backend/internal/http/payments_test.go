package http

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strconv"
	"testing"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/rankinglocal/backend/internal/db"
	"github.com/rankinglocal/backend/internal/dodo"
)

// fakePayments records what one webhook would write; InTx discards writes when fn fails.
type fakePayments struct {
	events      map[string]string // webhook-id → type
	subs        map[string]db.UpsertSubscriptionParams
	clientEmail []string
	failUpsert  bool
}

func newFakePayments() *fakePayments {
	return &fakePayments{events: map[string]string{}, subs: map[string]db.UpsertSubscriptionParams{}}
}

type fakePaymentTx struct {
	f      *fakePayments
	events map[string]string
	subs   map[string]db.UpsertSubscriptionParams
	emails []string
}

func (t *fakePaymentTx) InsertPaymentEvent(_ context.Context, a db.InsertPaymentEventParams) (int64, error) {
	if _, ok := t.f.events[a.WebhookID]; ok {
		return 0, nil
	}
	t.events[a.WebhookID] = a.Type
	return 1, nil
}

func (t *fakePaymentTx) UpsertSubscription(_ context.Context, a db.UpsertSubscriptionParams) error {
	if t.f.failUpsert {
		return errors.New("db down")
	}
	t.subs[a.SubscriptionID] = a
	return nil
}

func (t *fakePaymentTx) MarkLeadsClientByEmail(_ context.Context, email string) (int64, error) {
	t.emails = append(t.emails, email)
	return 1, nil
}

func (f *fakePayments) InTx(_ context.Context, fn func(PaymentQueries) error) error {
	tx := &fakePaymentTx{f: f, events: map[string]string{}, subs: map[string]db.UpsertSubscriptionParams{}}
	if err := fn(tx); err != nil {
		return err
	}
	for k, v := range tx.events {
		f.events[k] = v
	}
	for k, v := range tx.subs {
		f.subs[k] = v
	}
	f.clientEmail = append(f.clientEmail, tx.emails...)
	return nil
}

type fakeDodoAPI struct {
	sub   dodo.Subscription
	err   error
	calls int
}

func (f *fakeDodoAPI) GetSubscription(_ context.Context, id string) (dodo.Subscription, error) {
	f.calls++
	s := f.sub
	s.SubscriptionID = id
	return s, f.err
}

var testWebhookKey = []byte("test-webhook-key-0123456789abcdef")

func webhookRouter(t *testing.T, store PaymentStore, api SubscriptionFetcher, now time.Time, configured bool) *gin.Engine {
	t.Helper()
	gin.SetMode(gin.TestMode)
	h := &paymentHandlers{logger: slog.New(slog.NewTextHandler(io.Discard, nil)), store: store, api: api, now: func() time.Time { return now }}
	if configured {
		h.key = testWebhookKey
	}
	r := gin.New()
	r.POST("/api/v1/webhooks/dodo", h.webhook)
	return r
}

func sendWebhook(r http.Handler, id string, ts time.Time, body []byte, key []byte) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodPost, "/api/v1/webhooks/dodo", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("webhook-id", id)
	req.Header.Set("webhook-timestamp", strconv.FormatInt(ts.Unix(), 10))
	req.Header.Set("webhook-signature", dodo.Sign(key, id, ts.Unix(), body))
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)
	return rec
}

func subscriptionEvent(t *testing.T, typ, status string, at time.Time) []byte {
	t.Helper()
	b, err := json.Marshal(map[string]any{
		"business_id": "bus_1",
		"type":        typ,
		"timestamp":   at.Format(time.RFC3339),
		"data": map[string]any{
			"payload_type":             "Subscription",
			"subscription_id":          "sub_1",
			"status":                   status,
			"product_id":               "pdt_grow",
			"recurring_pre_tax_amount": 7900,
			"currency":                 "EUR",
			"next_billing_date":        at.Add(30 * 24 * time.Hour).Format(time.RFC3339),
			"customer":                 map[string]any{"customer_id": "cus_1", "email": "Owner@Cafe.cy", "name": "Maria"},
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	return b
}

func TestDodoWebhook(t *testing.T) {
	now := time.Date(2026, 12, 12, 12, 0, 0, 0, time.UTC)

	t.Run("not configured", func(t *testing.T) {
		r := webhookRouter(t, newFakePayments(), nil, now, false)
		if rec := sendWebhook(r, "msg_0", now, []byte(`{}`), testWebhookKey); rec.Code != http.StatusServiceUnavailable {
			t.Fatalf("status = %d, want 503", rec.Code)
		}
	})

	t.Run("bad signature is rejected and not stored", func(t *testing.T) {
		store := newFakePayments()
		r := webhookRouter(t, store, nil, now, true)
		body := subscriptionEvent(t, "subscription.active", "active", now)
		if rec := sendWebhook(r, "msg_1", now, body, []byte("wrong-key")); rec.Code != http.StatusUnauthorized {
			t.Fatalf("status = %d, want 401", rec.Code)
		}
		if len(store.events) != 0 {
			t.Fatal("event stored despite bad signature")
		}
	})

	t.Run("active subscription is stored and marks the lead as client", func(t *testing.T) {
		store := newFakePayments()
		r := webhookRouter(t, store, nil, now, true)
		body := subscriptionEvent(t, "subscription.active", "active", now)
		if rec := sendWebhook(r, "msg_2", now, body, testWebhookKey); rec.Code != http.StatusOK {
			t.Fatalf("status = %d, body %s", rec.Code, rec.Body)
		}
		s, ok := store.subs["sub_1"]
		if !ok || s.Status != "active" || s.Amount != 7900 || s.Currency != "EUR" || s.CustomerEmail != "Owner@Cafe.cy" || !s.NextBillingDate.Valid {
			t.Fatalf("subscription = %+v", s)
		}
		if !s.StateAt.Time.Equal(now) {
			t.Fatalf("state_at = %v, want event timestamp %v", s.StateAt.Time, now)
		}
		if len(store.clientEmail) != 1 || store.clientEmail[0] != "Owner@Cafe.cy" {
			t.Fatalf("leads marked = %v", store.clientEmail)
		}

		// A retry with the same webhook-id is acknowledged but not applied twice.
		if rec := sendWebhook(r, "msg_2", now, body, testWebhookKey); rec.Code != http.StatusOK {
			t.Fatalf("retry status = %d", rec.Code)
		}
		if len(store.clientEmail) != 1 {
			t.Fatalf("retry was processed again: %v", store.clientEmail)
		}
	})

	t.Run("cancelled subscription does not mark a lead", func(t *testing.T) {
		store := newFakePayments()
		r := webhookRouter(t, store, nil, now, true)
		body := subscriptionEvent(t, "subscription.cancelled", "cancelled", now)
		if rec := sendWebhook(r, "msg_3", now, body, testWebhookKey); rec.Code != http.StatusOK {
			t.Fatalf("status = %d", rec.Code)
		}
		if store.subs["sub_1"].Status != "cancelled" || len(store.clientEmail) != 0 {
			t.Fatalf("subs %+v, marked %v", store.subs, store.clientEmail)
		}
	})

	t.Run("payment event is only recorded", func(t *testing.T) {
		store := newFakePayments()
		r := webhookRouter(t, store, nil, now, true)
		body := []byte(`{"business_id":"bus_1","type":"payment.succeeded","timestamp":"2026-12-12T12:00:00Z","data":{"payload_type":"Payment","payment_id":"pay_1","total_amount":7900}}`)
		if rec := sendWebhook(r, "msg_4", now, body, testWebhookKey); rec.Code != http.StatusOK {
			t.Fatalf("status = %d", rec.Code)
		}
		if store.events["msg_4"] != "payment.succeeded" || len(store.subs) != 0 {
			t.Fatalf("events %v subs %v", store.events, store.subs)
		}
	})

	t.Run("with an API key the current state comes from Dodo", func(t *testing.T) {
		store := newFakePayments()
		api := &fakeDodoAPI{sub: dodo.Subscription{Status: "on_hold", ProductID: "pdt_grow", Currency: "EUR",
			RecurringPreTaxAmount: 7900, Customer: dodo.Customer{CustomerID: "cus_1", Email: "owner@cafe.cy", Name: "Maria"}}}
		r := webhookRouter(t, store, api, now, true)
		// The (older) event still says active; the API says on_hold, which wins.
		body := subscriptionEvent(t, "subscription.active", "active", now.Add(-time.Hour))
		if rec := sendWebhook(r, "msg_5", now, body, testWebhookKey); rec.Code != http.StatusOK {
			t.Fatalf("status = %d", rec.Code)
		}
		if api.calls != 1 || store.subs["sub_1"].Status != "on_hold" || len(store.clientEmail) != 0 {
			t.Fatalf("calls %d subs %+v marked %v", api.calls, store.subs, store.clientEmail)
		}
	})

	t.Run("Dodo API failure asks Dodo to retry and stores nothing", func(t *testing.T) {
		store := newFakePayments()
		r := webhookRouter(t, store, &fakeDodoAPI{err: errors.New("timeout")}, now, true)
		body := subscriptionEvent(t, "subscription.renewed", "active", now)
		if rec := sendWebhook(r, "msg_6", now, body, testWebhookKey); rec.Code != http.StatusBadGateway {
			t.Fatalf("status = %d, want 502", rec.Code)
		}
		if len(store.events) != 0 {
			t.Fatal("event recorded although processing failed")
		}
	})

	t.Run("database failure is not recorded, so the retry is processed", func(t *testing.T) {
		store := newFakePayments()
		store.failUpsert = true
		r := webhookRouter(t, store, nil, now, true)
		body := subscriptionEvent(t, "subscription.active", "active", now)
		if rec := sendWebhook(r, "msg_7", now, body, testWebhookKey); rec.Code != http.StatusInternalServerError {
			t.Fatalf("status = %d, want 500", rec.Code)
		}
		store.failUpsert = false
		if rec := sendWebhook(r, "msg_7", now, body, testWebhookKey); rec.Code != http.StatusOK || store.subs["sub_1"].Status != "active" {
			t.Fatalf("retry status = %d, subs %+v", rec.Code, store.subs)
		}
	})
}

// The secret format Dodo shows in the dashboard decodes to the key the handler uses.
func TestWebhookSecretFormat(t *testing.T) {
	key, err := dodo.DecodeSecret("whsec_" + base64.StdEncoding.EncodeToString(testWebhookKey))
	if err != nil || !bytes.Equal(key, testWebhookKey) {
		t.Fatalf("DecodeSecret = %q, %v", key, err)
	}
}
