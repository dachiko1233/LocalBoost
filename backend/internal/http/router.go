// Package http wires the Gin router, middleware and handlers.
package http

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/rankinglocal/backend/internal/config"
	"github.com/rankinglocal/backend/internal/db"
	"github.com/rankinglocal/backend/internal/dodo"
	"github.com/rankinglocal/backend/internal/google"
)

// Pinger is the slice of the DB pool the health check needs (lets tests use a fake).
type Pinger interface {
	Ping(ctx context.Context) error
}

// Deps are the collaborators the router needs. Interfaces so tests can pass fakes.
type Deps struct {
	DB     Pinger
	Audits AuditStore
	Places google.Client // nil disables the audit endpoints (503)
	Admin  AdminStore    // nil disables the admin endpoints (503)

	Payments PaymentStore        // nil (or no DODO_WEBHOOK_SECRET) disables the Dodo webhook (503)
	DodoAPI  SubscriptionFetcher // nil: subscription state comes from the webhook payload
	Checkout CheckoutCreator     // nil: "Get started" can't open a Dodo checkout
}

func NewRouter(cfg config.Config, logger *slog.Logger, pool *pgxpool.Pool) http.Handler {
	q := db.New(pool)
	deps := Deps{DB: pool, Audits: q, Admin: q, Payments: pgPaymentStore{pool}}
	if !cfg.AdminEnabled() {
		logger.Warn("ADMIN_EMAIL / ADMIN_PASSWORD_HASH not set: admin endpoints will answer 503")
	}
	if cfg.GooglePlacesAPIKey != "" {
		deps.Places = google.NewHTTPClient(cfg.GooglePlacesAPIKey)
	} else {
		logger.Warn("GOOGLE_PLACES_API_KEY is empty: audit endpoints will answer 503")
	}
	if cfg.DodoWebhookSecret == "" {
		logger.Warn("DODO_WEBHOOK_SECRET is empty: the Dodo webhook will answer 503")
	}
	if cfg.DodoAPIKey != "" {
		base := dodo.TestBaseURL
		if cfg.DodoMode == "live" {
			base = dodo.LiveBaseURL
		}
		client := dodo.NewClient(cfg.DodoAPIKey, base)
		deps.DodoAPI, deps.Checkout = client, client
		logger.Info("Dodo API enabled", "mode", cfg.DodoMode)
	}
	return newRouter(cfg, logger, deps)
}

func newRouter(cfg config.Config, logger *slog.Logger, deps Deps) *gin.Engine {
	if cfg.IsProduction() {
		gin.SetMode(gin.ReleaseMode)
	} else if cfg.AppEnv == "test" {
		gin.SetMode(gin.TestMode)
	}

	r := gin.New()
	// Client IP comes from the TCP connection. Configure trusted proxies when deploying behind one.
	_ = r.SetTrustedProxies(nil)
	r.Use(requestID(), requestLogger(logger), gin.Recovery(), securityHeaders(), cors(cfg.FrontendURL), bodyLimit())

	v1 := r.Group("/api/v1")
	v1.GET("/health", healthHandler(logger, deps.DB))

	perHour := cfg.RateLimitAuditPerHour
	if perHour < 1 {
		perHour = 10
	}
	ah := &auditHandlers{logger: logger, places: deps.Places, store: deps.Audits, salt: cfg.IPHashSalt}
	// Each step costs Google API calls, so both are rate-limited per IP.
	// Searching is cheaper and users may retry spellings, so it gets a larger budget.
	v1.GET("/audit/search", newIPLimiter(perHour*3).middleware(), ah.search)
	v1.POST("/audit", newIPLimiter(perHour).middleware(), ah.create)

	newAdminHandlers(cfg, logger, deps.Admin).register(v1)

	ph := &paymentHandlers{logger: logger, store: deps.Payments, api: deps.DodoAPI, now: time.Now}
	if cfg.DodoWebhookSecret != "" {
		ph.key, _ = dodo.DecodeSecret(cfg.DodoWebhookSecret) // validated in config.Load
	}
	// Configure in Dodo: Developer → Webhooks → https://rankinglocal.co/api/v1/webhooks/dodo
	v1.POST("/webhooks/dodo", ph.webhook)

	ch := &checkoutHandlers{logger: logger, api: deps.Checkout, products: cfg.DodoProducts, frontendURL: cfg.FrontendURL, mode: cfg.DodoMode}
	v1.GET("/checkout/:plan", newIPLimiter(30).middleware(), ch.start)

	return r
}

func healthHandler(logger *slog.Logger, db Pinger) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
		defer cancel()

		if err := db.Ping(ctx); err != nil {
			logger.ErrorContext(ctx, "health: db ping failed", "err", err)
			c.JSON(http.StatusServiceUnavailable, gin.H{"status": "unavailable", "db": "down"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"status": "ok", "db": "up"})
	}
}
