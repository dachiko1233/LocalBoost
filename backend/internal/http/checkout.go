package http

import (
	"context"
	"log/slog"
	"net/http"
	"net/url"
	"strings"

	"github.com/gin-gonic/gin"

	"github.com/rankinglocal/backend/internal/dodo"
)

// CheckoutCreator creates a hosted Dodo checkout and returns the URL to send the customer to.
type CheckoutCreator interface {
	CreateCheckout(ctx context.Context, r dodo.CheckoutRequest) (string, error)
}

type checkoutHandlers struct {
	logger      *slog.Logger
	api         CheckoutCreator   // nil without DODO_API_KEY
	products    map[string]string // plan → Dodo product ID
	frontendURL string
	mode        string // Dodo "test" or "live": picks the payment-link host
}

// paymentLink is Dodo's static payment link for a product. It needs no API call, so it is the
// fallback when there is no API key or a checkout session can't be created.
func (h *checkoutHandlers) paymentLink(productID, returnURL string) string {
	host := "https://checkout.dodopayments.com"
	if h.mode == "test" {
		host = "https://test.checkout.dodopayments.com"
	}
	return host + "/buy/" + url.PathEscape(productID) + "?quantity=1&redirect_url=" + url.QueryEscape(returnURL)
}

// start sends the visitor to Dodo's payment page for a plan ("Get started" links here).
// It is a plain link, so every outcome is a redirect: to Dodo, or back to the site.
func (h *checkoutHandlers) start(c *gin.Context) {
	ctx := c.Request.Context()
	plan := c.Param("plan")
	locale := normLocale(c.Query("locale"))
	site := strings.TrimRight(h.frontendURL, "/") + "/" + locale
	c.Header("Cache-Control", "no-store")

	productID, ok := h.products[plan]
	if !ok {
		h.logger.WarnContext(ctx, "checkout: plan not configured", "plan", plan)
		c.Redirect(http.StatusSeeOther, site+"/thanks?status=unavailable")
		return
	}
	if h.api == nil {
		c.Redirect(http.StatusSeeOther, h.paymentLink(productID, site+"/thanks"))
		return
	}
	url, err := h.api.CreateCheckout(ctx, dodo.CheckoutRequest{
		ProductID: productID,
		// Dodo appends subscription_id/payment_id, status and email to the return URL.
		ReturnURL: site + "/thanks",
		CancelURL: site + "/#pricing",
	})
	if err != nil {
		h.logger.ErrorContext(ctx, "checkout: create session failed, using payment link", "plan", plan, "err", err)
		c.Redirect(http.StatusSeeOther, h.paymentLink(productID, site+"/thanks"))
		return
	}
	h.logger.InfoContext(ctx, "checkout: session created", "plan", plan)
	c.Redirect(http.StatusSeeOther, url)
}
