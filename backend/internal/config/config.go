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
	}
	limit, err := strconv.Atoi(getenv("RATE_LIMIT_AUDIT_PER_HOUR", "10"))
	if err != nil || limit < 1 {
		return cfg, fmt.Errorf("invalid config: RATE_LIMIT_AUDIT_PER_HOUR must be a positive integer")
	}
	cfg.RateLimitAuditPerHour = limit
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

func getenv(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		return v
	}
	return fallback
}
