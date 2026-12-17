package http

import (
	"context"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"github.com/rankinglocal/backend/internal/dodo"
)

type fakeCheckout struct {
	got dodo.CheckoutRequest
	err error
}

func (f *fakeCheckout) CreateCheckout(_ context.Context, r dodo.CheckoutRequest) (string, error) {
	f.got = r
	return "https://test.checkout.dodopayments.com/session/cks_1", f.err
}

func TestCheckoutStart(t *testing.T) {
	gin.SetMode(gin.TestMode)
	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	products := map[string]string{"start": "pdt_start"}

	tests := []struct {
		name     string
		api      *fakeCheckout
		path     string
		wantLoc  string
		wantCart string
	}{
		{"configured plan goes to Dodo", &fakeCheckout{}, "/api/v1/checkout/start?locale=el",
			"https://test.checkout.dodopayments.com/session/cks_1", "pdt_start"},
		{"plan without product", &fakeCheckout{}, "/api/v1/checkout/grow?locale=ru",
			"https://rankinglocal.co/ru/thanks?status=unavailable", ""},
		{"unknown locale falls back to en", &fakeCheckout{}, "/api/v1/checkout/lead?locale=xx",
			"https://rankinglocal.co/en/thanks?status=unavailable", ""},
		{"Dodo error falls back to payment link", &fakeCheckout{err: errors.New("422")}, "/api/v1/checkout/start",
			"https://checkout.dodopayments.com/buy/pdt_start?quantity=1&redirect_url=https%3A%2F%2Frankinglocal.co%2Fen%2Fthanks", "pdt_start"},
		{"no API key uses payment link", nil, "/api/v1/checkout/start",
			"https://checkout.dodopayments.com/buy/pdt_start?quantity=1&redirect_url=https%3A%2F%2Frankinglocal.co%2Fen%2Fthanks", ""},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			h := &checkoutHandlers{logger: logger, products: products, frontendURL: "https://rankinglocal.co/"}
			if tt.api != nil {
				h.api = tt.api
			}
			r := gin.New()
			r.GET("/api/v1/checkout/:plan", h.start)
			rec := httptest.NewRecorder()
			r.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, tt.path, nil))
			if rec.Code != http.StatusSeeOther || rec.Header().Get("Location") != tt.wantLoc {
				t.Fatalf("got %d → %q, want 303 → %q", rec.Code, rec.Header().Get("Location"), tt.wantLoc)
			}
			if tt.api != nil && tt.api.got.ProductID != tt.wantCart {
				t.Fatalf("product = %q, want %q", tt.api.got.ProductID, tt.wantCart)
			}
		})
	}

	// Return and cancel URLs point back to the visitor's language.
	api := &fakeCheckout{}
	h := &checkoutHandlers{logger: logger, api: api, products: products, frontendURL: "https://rankinglocal.co"}
	r := gin.New()
	r.GET("/api/v1/checkout/:plan", h.start)
	r.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest(http.MethodGet, "/api/v1/checkout/start?locale=el", nil))
	if api.got.ReturnURL != "https://rankinglocal.co/el/thanks" || api.got.CancelURL != "https://rankinglocal.co/el/#pricing" {
		t.Fatalf("return %q cancel %q", api.got.ReturnURL, api.got.CancelURL)
	}
}
