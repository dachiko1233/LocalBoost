// Package config loads environment variables once into a typed, validated struct.
// Email settings are added with that feature.
package config

import (
	"errors"
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"

	"github.com/rankinglocal/backend/internal/dodo"
)

type Config struct {
	AppEnv      string
	AppName     string
	Port        string
	DatabaseURL string
	FrontendURL string

	GooglePlacesAPIKey    string
	IPHashSalt            string
	RateLimitAuditPerHour int

	// Admin area. Empty AdminPasswordHash disables /admin (503).
	AdminEmail        string
	AdminPasswordHash string
	SessionSecret     string

	// Dodo Payments. An empty DodoWebhookSecret disables the webhook (503); an empty DodoAPIKey
	// stores subscription state from the webhook payload instead of re-reading it from the API.
	DodoAPIKey        string
	DodoWebhookSecret string
	DodoMode          string // "test" or "live": picks the API base URL
	// Dodo product ID per pricing plan ("start", "grow", "lead"); a plan with an ID gets a checkout.
	DodoProducts map[string]string
}

// AdminEnabled reports whether admin login is configured.
func (c Config) AdminEnabled() bool { return c.AdminEmail != "" && c.AdminPasswordHash != "" }

func (c Config) IsProduction() bool { return c.AppEnv == "production" }

func Load() (Config, error) {
	cfg := Config{
		AppEnv:      getenv("APP_ENV", "development"),
		AppName:     getenv("APP_NAME", "RankingLocal"),
		Port:        getenv("PORT", "8080"),
		DatabaseURL: os.Getenv("DATABASE_URL"),
		FrontendURL: getenv("FRONTEND_URL", "http://localhost:3000"),

		GooglePlacesAPIKey: os.Getenv("GOOGLE_PLACES_API_KEY"),
		IPHashSalt:         os.Getenv("IP_HASH_SALT"),

		AdminEmail:        os.Getenv("ADMIN_EMAIL"),
		AdminPasswordHash: os.Getenv("ADMIN_PASSWORD_HASH"),
		SessionSecret:     os.Getenv("SESSION_SECRET"),

		DodoAPIKey:        strings.TrimSpace(os.Getenv("DODO_API_KEY")),
		DodoWebhookSecret: strings.TrimSpace(os.Getenv("DODO_WEBHOOK_SECRET")),
		DodoMode:          strings.TrimSpace(os.Getenv("DODO_ENVIRONMENT")),
		DodoProducts:      dodoProducts(),
	}
	limit, err := strconv.Atoi(getenv("RATE_LIMIT_AUDIT_PER_HOUR", "10"))
	if err != nil || limit < 1 {
		return cfg, fmt.Errorf("invalid config: RATE_LIMIT_AUDIT_PER_HOUR must be a positive integer")
	}
	cfg.RateLimitAuditPerHour = limit
	// Keys made since Dodo added prefixes say which mode they belong to; that wins over DODO_ENVIRONMENT.
	switch {
	case strings.HasPrefix(cfg.DodoAPIKey, "dodo_test_"):
		if cfg.DodoMode == "live" {
			return cfg, errors.New("invalid config: DODO_API_KEY is a test key but DODO_ENVIRONMENT=live")
		}
		cfg.DodoMode = "test"
	case strings.HasPrefix(cfg.DodoAPIKey, "dodo_live_"):
		if cfg.DodoMode == "test" {
			return cfg, errors.New("invalid config: DODO_API_KEY is a live key but DODO_ENVIRONMENT=test")
		}
		cfg.DodoMode = "live"
	}
	return cfg, cfg.validate()
}

func (c Config) validate() error {
	var errs []error
	switch c.AppEnv {
	case "development", "test", "production":
	default:
		errs = append(errs, fmt.Errorf("APP_ENV must be development, test or production, got %q", c.AppEnv))
	}
	if p, err := strconv.Atoi(c.Port); err != nil || p < 1 || p > 65535 {
		errs = append(errs, fmt.Errorf("PORT must be a valid port, got %q", c.Port))
	}
	if c.DatabaseURL == "" {
		errs = append(errs, errors.New("DATABASE_URL is required"))
	}
	if c.AdminPasswordHash != "" && !strings.HasPrefix(c.AdminPasswordHash, "$argon2id$") {
		errs = append(errs, errors.New("ADMIN_PASSWORD_HASH must be an argon2id hash (run `make hash-password`); "+
			"in .env wrap it in single quotes so the $ signs are kept"))
	}
	if u, err := url.Parse(c.FrontendURL); err != nil || u.Scheme == "" || u.Host == "" {
		errs = append(errs, fmt.Errorf("FRONTEND_URL must be an absolute URL, got %q", c.FrontendURL))
	}
	if c.DodoMode != "" && c.DodoMode != "test" && c.DodoMode != "live" {
		errs = append(errs, fmt.Errorf("DODO_ENVIRONMENT must be test or live, got %q", c.DodoMode))
	}
	if c.DodoAPIKey != "" && c.DodoMode == "" {
		errs = append(errs, errors.New("DODO_ENVIRONMENT (test or live) is required for a DODO_API_KEY without a dodo_test_/dodo_live_ prefix"))
	}
	if c.DodoWebhookSecret != "" {
		if _, err := dodo.DecodeSecret(c.DodoWebhookSecret); err != nil {
			errs = append(errs, fmt.Errorf("DODO_WEBHOOK_SECRET: %w", err))
		}
	}
	if c.IsProduction() {
		if c.GooglePlacesAPIKey == "" {
			errs = append(errs, errors.New("GOOGLE_PLACES_API_KEY is required in production"))
		}
		if !c.AdminEnabled() {
			errs = append(errs, errors.New("ADMIN_EMAIL and ADMIN_PASSWORD_HASH are required in production"))
		}
		if len(c.SessionSecret) < 32 {
			errs = append(errs, errors.New("SESSION_SECRET must be at least 32 characters in production"))
		}
		if len(c.IPHashSalt) < 16 {
			errs = append(errs, errors.New("IP_HASH_SALT must be at least 16 characters in production"))
		}
	}
	if err := errors.Join(errs...); err != nil {
		return fmt.Errorf("invalid config: %w", err)
	}
	return nil
}

// dodoProducts reads DODO_PRODUCT_<PLAN>, or else a product ID ("pdt_…") put in the frontend's
// NEXT_PUBLIC_DODO_CHECKOUT_<PLAN>, so one value in .env is enough locally.
func dodoProducts() map[string]string {
	out := map[string]string{}
	for _, plan := range []string{"start", "grow", "lead"} {
		up := strings.ToUpper(plan)
		id := strings.TrimSpace(os.Getenv("DODO_PRODUCT_" + up))
		if id == "" {
			if v := strings.TrimSpace(os.Getenv("NEXT_PUBLIC_DODO_CHECKOUT_" + up)); strings.HasPrefix(v, "pdt_") {
				id = v
			}
		}
		if id != "" {
			out[plan] = id
		}
	}
	return out
}

func getenv(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		return v
	}
	return fallback
}
