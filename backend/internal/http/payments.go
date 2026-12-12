package http

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/rankinglocal/backend/internal/db"
	"github.com/rankinglocal/backend/internal/dodo"
)

// PaymentQueries are the writes one webhook makes, all inside one transaction.
type PaymentQueries interface {
	InsertPaymentEvent(ctx context.Context, arg db.InsertPaymentEventParams) (int64, error)
	UpsertSubscription(ctx context.Context, arg db.UpsertSubscriptionParams) error
	MarkLeadsClientByEmail(ctx context.Context, email string) (int64, error)
}

// PaymentStore runs fn in a transaction, so an event is only recorded together with its effects:
// if processing fails, Dodo's retry (same webhook-id) is processed again instead of skipped.
type PaymentStore interface {
	InTx(ctx context.Context, fn func(PaymentQueries) error) error
}

// SubscriptionFetcher reads the current subscription from the Dodo API.
type SubscriptionFetcher interface {
	GetSubscription(ctx context.Context, id string) (dodo.Subscription, error)
}

type pgPaymentStore struct{ pool *pgxpool.Pool }

func (s pgPaymentStore) InTx(ctx context.Context, fn func(PaymentQueries) error) error {
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error { return fn(db.New(tx)) })
}

type paymentHandlers struct {
	logger *slog.Logger
	key    []byte              // nil: webhook not configured
	store  PaymentStore        // nil: webhook not configured
	api    SubscriptionFetcher // nil: trust the webhook payload
	now    func() time.Time
}

func (h *paymentHandlers) webhook(c *gin.Context) {
	ctx := c.Request.Context()
	if h.key == nil || h.store == nil {
		writeError(c, http.StatusServiceUnavailable, codeNotConfigured, "Payments webhook is not configured.", nil)
		return
	}
	// The signature covers the exact bytes, so read the raw body before any parsing.
	body, err := io.ReadAll(c.Request.Body)
	if err != nil {
		writeError(c, http.StatusRequestEntityTooLarge, codeValidation, "Body too large.", nil)
		return
	}
	if err := dodo.Verify(h.key, c.Request.Header, body, h.now()); err != nil {
		h.logger.WarnContext(ctx, "dodo webhook rejected", "reason", err.Error())
		writeError(c, http.StatusUnauthorized, codeUnauthorized, "Invalid webhook signature.", nil)
		return
	}
	var ev dodo.Event
	if err := json.Unmarshal(body, &ev); err != nil || ev.Type == "" {
		writeError(c, http.StatusBadRequest, codeValidation, "Invalid webhook payload.", nil)
		return
	}
	webhookID := c.GetHeader("webhook-id")
	log := h.logger.With("webhook_id", webhookID, "type", ev.Type)

	// Work out the subscription state before opening the transaction (it may call the Dodo API).
	sub, stateAt, err := h.subscriptionState(ctx, ev)
	if err != nil {
		// 5xx makes Dodo retry later; the event is not recorded yet.
		log.ErrorContext(ctx, "dodo webhook: fetch subscription failed", "err", err)
		writeError(c, http.StatusBadGateway, codeUpstream, "Could not read the subscription from Dodo.", nil)
		return
	}

	duplicate := false
	var leadsMarked int64
	err = h.store.InTx(ctx, func(q PaymentQueries) error {
		n, err := q.InsertPaymentEvent(ctx, db.InsertPaymentEventParams{WebhookID: webhookID, Type: ev.Type, Payload: body})
		if err != nil {
			return err
		}
		if n == 0 {
			duplicate = true
			return nil
		}
		if sub == nil {
			return nil
		}
		if err := q.UpsertSubscription(ctx, upsertParams(*sub, stateAt)); err != nil {
			return err
		}
		if sub.Status == "active" {
			leadsMarked, err = q.MarkLeadsClientByEmail(ctx, sub.Customer.Email)
		}
		return err
	})
	if err != nil {
		log.ErrorContext(ctx, "dodo webhook: store failed", "err", err)
		writeError(c, http.StatusInternalServerError, codeInternal, "Could not store the event.", nil)
		return
	}

	attrs := []any{"duplicate", duplicate}
	if sub != nil {
		attrs = append(attrs, "subscription_id", sub.SubscriptionID, "status", sub.Status, "leads_marked_client", leadsMarked)
	}
	log.InfoContext(ctx, "dodo webhook processed", attrs...)
	c.JSON(http.StatusOK, gin.H{"received": true})
}

// subscriptionState returns the subscription a subscription.* event is about, or nil for other
// events. With an API key it re-reads the subscription, so out-of-order deliveries can't leave a
// stale status; without one it uses the payload, ordered by the event timestamp.
func (h *paymentHandlers) subscriptionState(ctx context.Context, ev dodo.Event) (*dodo.Subscription, time.Time, error) {
	if !strings.HasPrefix(ev.Type, "subscription.") {
		return nil, time.Time{}, nil
	}
	var fromEvent dodo.Subscription
	if err := json.Unmarshal(ev.Data, &fromEvent); err != nil || fromEvent.SubscriptionID == "" {
		h.logger.WarnContext(ctx, "dodo webhook: subscription event without subscription_id", "type", ev.Type)
		return nil, time.Time{}, nil
	}
	if h.api != nil {
		fresh, err := h.api.GetSubscription(ctx, fromEvent.SubscriptionID)
		if err != nil {
			return nil, time.Time{}, err
		}
		if !fresh.Complete() {
			return nil, time.Time{}, errors.New("dodo returned an incomplete subscription")
		}
		return &fresh, h.now(), nil
	}
	if !fromEvent.Complete() {
		h.logger.WarnContext(ctx, "dodo webhook: subscription payload incomplete, not stored", "type", ev.Type)
		return nil, time.Time{}, nil
	}
	at := ev.Timestamp
	if at.IsZero() {
		at = h.now()
	}
	return &fromEvent, at, nil
}

func upsertParams(s dodo.Subscription, stateAt time.Time) db.UpsertSubscriptionParams {
	return db.UpsertSubscriptionParams{
		SubscriptionID:  s.SubscriptionID,
		CustomerID:      s.Customer.CustomerID,
		CustomerEmail:   s.Customer.Email,
		CustomerName:    s.Customer.Name,
		ProductID:       s.ProductID,
		Status:          s.Status,
		Amount:          int32(s.RecurringPreTaxAmount),
		Currency:        s.Currency,
		NextBillingDate: tsPtr(s.NextBillingDate),
		CancelledAt:     tsPtr(s.CancelledAt),
		StateAt:         pgtype.Timestamptz{Time: stateAt, Valid: true},
	}
}

func tsPtr(t *time.Time) pgtype.Timestamptz {
	if t == nil || t.IsZero() {
		return pgtype.Timestamptz{}
	}
	return pgtype.Timestamptz{Time: *t, Valid: true}
}

// --- admin ---

const subscriptionsPageSize = 50

type subscriptionItem struct {
	SubscriptionID  string  `json:"subscriptionId"`
	CustomerEmail   string  `json:"customerEmail"`
	CustomerName    string  `json:"customerName"`
	ProductID       string  `json:"productId"`
	Status          string  `json:"status"`
	Amount          int     `json:"amount"`
	Currency        string  `json:"currency"`
	NextBillingDate *string `json:"nextBillingDate"`
	CancelledAt     *string `json:"cancelledAt"`
	CreatedAt       string  `json:"createdAt"`
	UpdatedAt       string  `json:"updatedAt"`
}

type paymentEventItem struct {
	Type           string `json:"type"`
	CustomerEmail  string `json:"customerEmail"`
	SubscriptionID string `json:"subscriptionId"`
	PaymentID      string `json:"paymentId"`
	ReceivedAt     string `json:"receivedAt"`
}

func optionalTime(t pgtype.Timestamptz) *string {
	if !t.Valid {
		return nil
	}
	s := timeString(t)
	return &s
}

func (h *adminHandlers) listSubscriptions(c *gin.Context) {
	ctx := c.Request.Context()
	rows, err := h.store.ListSubscriptions(ctx, db.ListSubscriptionsParams{Lim: subscriptionsPageSize, Off: 0})
	if err != nil {
		h.internal(c, "list subscriptions", err)
		return
	}
	total, err := h.store.CountSubscriptions(ctx)
	if err != nil {
		h.internal(c, "count subscriptions", err)
		return
	}
	events, err := h.store.ListPaymentEvents(ctx, 30)
	if err != nil {
		h.internal(c, "list payment events", err)
		return
	}
	subs := make([]subscriptionItem, 0, len(rows))
	for _, r := range rows {
		subs = append(subs, subscriptionItem{
			SubscriptionID: r.SubscriptionID, CustomerEmail: r.CustomerEmail, CustomerName: r.CustomerName,
			ProductID: r.ProductID, Status: r.Status, Amount: int(r.Amount), Currency: r.Currency,
			NextBillingDate: optionalTime(r.NextBillingDate), CancelledAt: optionalTime(r.CancelledAt),
			CreatedAt: timeString(r.CreatedAt), UpdatedAt: timeString(r.UpdatedAt),
		})
	}
	evs := make([]paymentEventItem, 0, len(events))
	for _, e := range events {
		evs = append(evs, paymentEventItem{
			Type: e.Type, CustomerEmail: e.CustomerEmail, SubscriptionID: e.SubscriptionID,
			PaymentID: e.PaymentID, ReceivedAt: timeString(e.ReceivedAt),
		})
	}
	c.JSON(http.StatusOK, gin.H{"subscriptions": subs, "total": total, "events": evs})
}
