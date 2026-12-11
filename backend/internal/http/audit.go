package http

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"log/slog"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/rankinglocal/backend/internal/audit"
	"github.com/rankinglocal/backend/internal/db"
	"github.com/rankinglocal/backend/internal/google"
)

// AuditStore is the slice of the DB the audit endpoints need (lets tests use a fake).
type AuditStore interface {
	CreateAudit(ctx context.Context, arg db.CreateAuditParams) (db.CreateAuditRow, error)
}

type auditHandlers struct {
	logger *slog.Logger
	places google.Client // nil when GOOGLE_PLACES_API_KEY is not set
	store  AuditStore
	salt   string
}

var locales = map[string]bool{"en": true, "el": true, "ru": true}

func normLocale(l string) string {
	if locales[l] {
		return l
	}
	return "en"
}

// GET /audit/search?q=&city=&locale=
func (h *auditHandlers) search(c *gin.Context) {
	if !h.configured(c) {
		return
	}
	q := strings.TrimSpace(c.Query("q"))
	city := strings.TrimSpace(c.Query("city"))
	if name := nameFromMapsURL(q); name != "" {
		q = name
	}
	if len([]rune(q)) < 2 || len(q) > 200 || len(city) > 100 {
		writeError(c, http.StatusBadRequest, codeValidation, "Please enter your business name.",
			map[string]any{"field": "q"})
		return
	}
	query := q
	if city != "" {
		query += ", " + city
	}

	ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Second)
	defer cancel()
	results, err := h.places.Search(ctx, query, normLocale(c.Query("locale")))
	if err != nil {
		h.logger.ErrorContext(ctx, "places search failed", "err", err)
		writeError(c, http.StatusBadGateway, codeUpstream, "Search is unavailable right now. Please try again.", nil)
		return
	}
	c.JSON(http.StatusOK, gin.H{"candidates": results})
}

type auditRequest struct {
	PlaceID string `json:"placeId" binding:"required,max=300"`
	Locale  string `json:"locale"`
	// What the visitor typed in the search form; saved so the admin sees who checked.
	Query string `json:"query" binding:"max=200"`
	City  string `json:"city" binding:"max=100"`
}

type competitorView struct {
	Name        string   `json:"name"`
	Rating      *float64 `json:"rating"`
	ReviewCount int      `json:"reviewCount"`
	PhotoCount  *int     `json:"photoCount"`
	Score       int      `json:"score"`
	MapsURI     string   `json:"mapsUri"`
}

type placeView struct {
	ID          string   `json:"id"`
	Name        string   `json:"name"`
	Address     string   `json:"address"`
	Category    string   `json:"category"`
	Rating      *float64 `json:"rating"`
	ReviewCount int      `json:"reviewCount"`
	PhotoCount  *int     `json:"photoCount"`
	MapsURI     string   `json:"mapsUri"`
}

// POST /audit  { placeId, locale }
func (h *auditHandlers) create(c *gin.Context) {
	if !h.configured(c) {
		return
	}
	var req auditRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		writeError(c, http.StatusBadRequest, codeValidation, "placeId is required.", map[string]any{"field": "placeId"})
		return
	}
	locale := normLocale(req.Locale)

	ctx, cancel := context.WithTimeout(c.Request.Context(), 20*time.Second)
	defer cancel()

	place, err := h.places.Details(ctx, req.PlaceID, locale)
	if errors.Is(err, google.ErrNotFound) {
		writeError(c, http.StatusNotFound, codeNotFound, "We couldn't find that business on Google.", nil)
		return
	}
	if err != nil {
		h.logger.ErrorContext(ctx, "places details failed", "err", err)
		writeError(c, http.StatusBadGateway, codeUpstream, "Google is not answering right now. Please try again.", nil)
		return
	}

	competitors, err := h.places.Nearby(ctx, place, locale, 3)
	if err != nil {
		// Not fatal: the competitor check becomes "could not check".
		h.logger.WarnContext(ctx, "places nearby failed", "err", err)
		competitors = nil
	}

	result := audit.Score(audit.InputFromPlace(place, competitors), audit.DefaultWeights)

	compViews := make([]competitorView, 0, len(competitors))
	for _, cp := range competitors {
		r := audit.Score(audit.InputFromPlace(cp, nil), audit.DefaultWeights)
		compViews = append(compViews, competitorView{
			Name: cp.Name, Rating: cp.Rating, ReviewCount: count(cp.UserRatingCount),
			PhotoCount: cp.PhotoCount, Score: r.Score, MapsURI: cp.MapsURI,
		})
	}

	row, err := h.store.CreateAudit(ctx, db.CreateAuditParams{
		PlaceID:   place.ID,
		Score:     int16(result.Score),
		Issues:    result.Issues,
		Locale:    locale,
		IpHash:    pgtype.Text{String: h.hashIP(c.ClientIP()), Valid: h.salt != ""},
		TypedName: optText(typedName(req.Query)),
		TypedCity: optText(strings.TrimSpace(req.City)),
	})
	if err != nil {
		h.logger.ErrorContext(ctx, "save audit failed", "err", err)
		writeError(c, http.StatusInternalServerError, codeInternal, "Something went wrong. Please try again.", nil)
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"auditId": uuidString(row.ID),
		"place": placeView{
			ID: place.ID, Name: place.Name, Address: place.Address, Category: place.PrimaryTypeName,
			Rating: place.Rating, ReviewCount: count(place.UserRatingCount),
			PhotoCount: place.PhotoCount, MapsURI: place.MapsURI,
		},
		"score":       result.Score,
		"checks":      result.Checks,
		"issues":      result.Issues,
		"competitors": compViews,
	})
}

// typedName returns the business name the visitor typed (a pasted Maps link becomes its name).
func typedName(q string) string {
	q = strings.TrimSpace(q)
	if name := nameFromMapsURL(q); name != "" {
		return name
	}
	return q
}

func optText(s string) pgtype.Text { return pgtype.Text{String: s, Valid: s != ""} }

func (h *auditHandlers) configured(c *gin.Context) bool {
	if h.places == nil {
		writeError(c, http.StatusServiceUnavailable, codeNotConfigured,
			"The audit is not configured (missing Google Places API key).", nil)
		return false
	}
	return true
}

func (h *auditHandlers) hashIP(ip string) string {
	if h.salt == "" {
		return ""
	}
	sum := sha256.Sum256([]byte(h.salt + "|" + ip))
	return hex.EncodeToString(sum[:])
}

// nameFromMapsURL pulls the business name out of a pasted Google Maps link like
// https://www.google.com/maps/place/Kaf%C3%A9+Thalassa/@34.6,33.0,17z/...
// Short links (maps.app.goo.gl) are not resolved; the user is asked for the name instead.
func nameFromMapsURL(s string) string {
	if !strings.HasPrefix(s, "http") {
		return ""
	}
	u, err := url.Parse(s)
	if err != nil || !strings.Contains(u.Host, "google.") {
		return ""
	}
	_, rest, ok := strings.Cut(u.Path, "/maps/place/")
	if !ok {
		return ""
	}
	seg, _, _ := strings.Cut(rest, "/")
	name, err := url.PathUnescape(strings.ReplaceAll(seg, "+", " "))
	if err != nil {
		return ""
	}
	return strings.TrimSpace(name)
}

func count(p *int) int {
	if p == nil {
		return 0
	}
	return *p
}

func uuidString(u pgtype.UUID) string {
	if !u.Valid {
		return ""
	}
	b := u.Bytes
	h := hex.EncodeToString(b[:])
	return h[0:8] + "-" + h[8:12] + "-" + h[12:16] + "-" + h[16:20] + "-" + h[20:32]
}
