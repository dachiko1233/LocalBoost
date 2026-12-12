package http

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/csv"
	"encoding/hex"
	"errors"
	"log/slog"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/rankinglocal/backend/internal/auth"
	"github.com/rankinglocal/backend/internal/config"
	"github.com/rankinglocal/backend/internal/db"
)

// AdminStore is the slice of the DB the admin endpoints need (lets tests use a fake).
type AdminStore interface {
	CreateAdminSession(ctx context.Context, arg db.CreateAdminSessionParams) error
	GetAdminSession(ctx context.Context, id string) (db.AdminSession, error)
	DeleteAdminSession(ctx context.Context, id string) error
	DeleteExpiredAdminSessions(ctx context.Context) error

	ListLeads(ctx context.Context, arg db.ListLeadsParams) ([]db.ListLeadsRow, error)
	CountLeads(ctx context.Context, arg db.CountLeadsParams) (int64, error)
	CountLeadsByStatus(ctx context.Context) ([]db.CountLeadsByStatusRow, error)
	GetLead(ctx context.Context, id pgtype.UUID) (db.GetLeadRow, error)
	UpdateLead(ctx context.Context, arg db.UpdateLeadParams) (db.UpdateLeadRow, error)
	DeleteLead(ctx context.Context, id pgtype.UUID) (int64, error)
	ExportLeads(ctx context.Context) ([]db.ExportLeadsRow, error)

	ListAudits(ctx context.Context, arg db.ListAuditsParams) ([]db.ListAuditsRow, error)
	CountAudits(ctx context.Context) (int64, error)

	ListSubscriptions(ctx context.Context, arg db.ListSubscriptionsParams) ([]db.ListSubscriptionsRow, error)
	CountSubscriptions(ctx context.Context) (int64, error)
	ListPaymentEvents(ctx context.Context, lim int32) ([]db.ListPaymentEventsRow, error)
}

const (
	sessionCookie = "lb_admin"
	sessionPath   = "/api/v1/admin"
	sessionTTL    = 7 * 24 * time.Hour
	leadsPageSize = 25
	maxNotesLen   = 5000
)

var leadStatuses = []string{"new", "contacted", "client", "lost"}

func validStatus(s string) bool {
	for _, v := range leadStatuses {
		if v == s {
			return true
		}
	}
	return false
}

type adminHandlers struct {
	logger      *slog.Logger
	store       AdminStore
	email       string
	hash        string
	secret      string
	secure      bool
	frontendURL string
}

func newAdminHandlers(cfg config.Config, logger *slog.Logger, store AdminStore) *adminHandlers {
	return &adminHandlers{
		logger: logger, store: store,
		email: strings.ToLower(strings.TrimSpace(cfg.AdminEmail)), hash: cfg.AdminPasswordHash,
		secret: cfg.SessionSecret, secure: cfg.IsProduction(), frontendURL: cfg.FrontendURL,
	}
}

func (h *adminHandlers) register(v1 *gin.RouterGroup) {
	g := v1.Group("/admin", noStore(), h.enabled(), h.sameOrigin())
	g.POST("/login", newIPLimiter(10).middleware(), h.login)
	g.POST("/logout", h.logout)

	in := g.Group("", h.requireSession())
	in.GET("/me", h.me)
	in.GET("/leads", h.listLeads)
	in.GET("/leads/export.csv", h.exportCSV)
	in.GET("/leads/:id", h.getLead)
	in.PATCH("/leads/:id", h.updateLead)
	in.DELETE("/leads/:id", h.deleteLead)
	in.GET("/audits", h.listAudits)
	in.GET("/subscriptions", h.listSubscriptions)
}

// --- middleware ---

func noStore() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Cache-Control", "no-store")
		c.Next()
	}
}

func (h *adminHandlers) enabled() gin.HandlerFunc {
	return func(c *gin.Context) {
		if h.store == nil || h.email == "" || h.hash == "" {
			writeError(c, http.StatusServiceUnavailable, codeNotConfigured,
				"The admin area is not configured (set ADMIN_EMAIL and ADMIN_PASSWORD_HASH).", nil)
			return
		}
		c.Next()
	}
}

// sameOrigin blocks state-changing requests sent by browsers from any page other than our frontend.
// Together with the SameSite=Lax cookie this is our CSRF protection.
func (h *adminHandlers) sameOrigin() gin.HandlerFunc {
	return func(c *gin.Context) {
		if c.Request.Method != http.MethodGet && c.Request.Method != http.MethodHead {
			if o := c.GetHeader("Origin"); o != "" && o != h.frontendURL {
				writeError(c, http.StatusForbidden, codeForbidden, "Request blocked.", nil)
				return
			}
		}
		c.Next()
	}
}

func (h *adminHandlers) requireSession() gin.HandlerFunc {
	return func(c *gin.Context) {
		token, err := c.Cookie(sessionCookie)
		if err != nil || token == "" {
			writeError(c, http.StatusUnauthorized, codeUnauthorized, "Please log in.", nil)
			return
		}
		if _, err := h.store.GetAdminSession(c.Request.Context(), h.sessionID(token)); err != nil {
			if !errors.Is(err, pgx.ErrNoRows) {
				h.logger.ErrorContext(c, "admin: session lookup failed", "err", err)
				writeError(c, http.StatusInternalServerError, codeInternal, "Something went wrong.", nil)
				return
			}
			h.clearCookie(c)
			writeError(c, http.StatusUnauthorized, codeUnauthorized, "Your session has expired. Please log in again.", nil)
			return
		}
		c.Next()
	}
}

// sessionID is what we store in the DB: an HMAC of the cookie token, so a DB leak can't be replayed.
func (h *adminHandlers) sessionID(token string) string {
	mac := hmac.New(sha256.New, []byte(h.secret))
	mac.Write([]byte(token))
	return hex.EncodeToString(mac.Sum(nil))
}

func (h *adminHandlers) setCookie(c *gin.Context, token string, maxAge int) {
	http.SetCookie(c.Writer, &http.Cookie{
		Name: sessionCookie, Value: token, Path: sessionPath, MaxAge: maxAge,
		HttpOnly: true, Secure: h.secure, SameSite: http.SameSiteLaxMode,
	})
}

func (h *adminHandlers) clearCookie(c *gin.Context) { h.setCookie(c, "", -1) }

// --- auth ---

type loginRequest struct {
	Email    string `json:"email" binding:"required,max=320"`
	Password string `json:"password" binding:"required,max=200"`
}

// POST /admin/login  { email, password }
func (h *adminHandlers) login(c *gin.Context) {
	var req loginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		writeError(c, http.StatusBadRequest, codeValidation, "Enter your email and password.", nil)
		return
	}
	emailOK := subtle.ConstantTimeCompare([]byte(strings.ToLower(strings.TrimSpace(req.Email))), []byte(h.email)) == 1
	// Always verify the password so a wrong email takes as long as a wrong password.
	pwOK, err := auth.VerifyPassword(req.Password, h.hash)
	if err != nil {
		h.logger.ErrorContext(c, "admin: ADMIN_PASSWORD_HASH is invalid", "err", err)
		writeError(c, http.StatusInternalServerError, codeInternal, "Admin login is misconfigured.", nil)
		return
	}
	if !emailOK || !pwOK {
		h.logger.WarnContext(c, "admin: failed login")
		writeError(c, http.StatusUnauthorized, codeUnauthorized, "Wrong email or password.", nil)
		return
	}

	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		writeError(c, http.StatusInternalServerError, codeInternal, "Something went wrong.", nil)
		return
	}
	token := hex.EncodeToString(b)
	ctx := c.Request.Context()
	if err := h.store.DeleteExpiredAdminSessions(ctx); err != nil {
		h.logger.WarnContext(ctx, "admin: cleaning expired sessions failed", "err", err)
	}
	err = h.store.CreateAdminSession(ctx, db.CreateAdminSessionParams{
		ID:        h.sessionID(token),
		ExpiresAt: pgtype.Timestamptz{Time: time.Now().Add(sessionTTL), Valid: true},
	})
	if err != nil {
		h.logger.ErrorContext(ctx, "admin: create session failed", "err", err)
		writeError(c, http.StatusInternalServerError, codeInternal, "Something went wrong.", nil)
		return
	}
	h.setCookie(c, token, int(sessionTTL.Seconds()))
	c.JSON(http.StatusOK, gin.H{"email": h.email})
}

// POST /admin/logout
func (h *adminHandlers) logout(c *gin.Context) {
	if token, err := c.Cookie(sessionCookie); err == nil && token != "" {
		if err := h.store.DeleteAdminSession(c.Request.Context(), h.sessionID(token)); err != nil {
			h.logger.WarnContext(c, "admin: delete session failed", "err", err)
		}
	}
	h.clearCookie(c)
	c.Status(http.StatusNoContent)
}

// GET /admin/me
func (h *adminHandlers) me(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"email": h.email})
}

// --- leads ---

type leadListItem struct {
	ID           string  `json:"id"`
	Source       string  `json:"source"`
	Name         string  `json:"name"`
	BusinessName *string `json:"businessName"`
	Email        string  `json:"email"`
	Phone        *string `json:"phone"`
	Status       string  `json:"status"`
	Locale       string  `json:"locale"`
	AuditScore   *int    `json:"auditScore"`
	CreatedAt    string  `json:"createdAt"`
}

// GET /admin/leads?status=&q=&page=
func (h *adminHandlers) listLeads(c *gin.Context) {
	status := c.Query("status")
	if status != "" && !validStatus(status) {
		writeError(c, http.StatusBadRequest, codeValidation, "Unknown status.", map[string]any{"field": "status"})
		return
	}
	search := strings.TrimSpace(c.Query("q"))
	if len(search) > 100 {
		search = search[:100]
	}
	page, err := strconv.Atoi(c.DefaultQuery("page", "1"))
	if err != nil || page < 1 || page > 100000 {
		page = 1
	}

	ctx := c.Request.Context()
	rows, err := h.store.ListLeads(ctx, db.ListLeadsParams{
		Status: status, Search: search, Lim: leadsPageSize, Off: int32((page - 1) * leadsPageSize),
	})
	if err != nil {
		h.internal(c, "list leads", err)
		return
	}
	total, err := h.store.CountLeads(ctx, db.CountLeadsParams{Status: status, Search: search})
	if err != nil {
		h.internal(c, "count leads", err)
		return
	}
	byStatus, err := h.store.CountLeadsByStatus(ctx)
	if err != nil {
		h.internal(c, "count leads by status", err)
		return
	}
	counts := map[string]int64{"all": 0}
	for _, s := range leadStatuses {
		counts[s] = 0
	}
	for _, r := range byStatus {
		counts[r.Status] = r.Total
		counts["all"] += r.Total
	}

	items := make([]leadListItem, 0, len(rows))
	for _, r := range rows {
		items = append(items, leadListItem{
			ID: uuidString(r.ID), Source: r.Source, Name: r.Name, BusinessName: textPtr(r.BusinessName),
			Email: r.Email, Phone: textPtr(r.Phone), Status: r.Status, Locale: r.Locale,
			AuditScore: int2Ptr(r.AuditScore), CreatedAt: timeString(r.CreatedAt),
		})
	}
	c.JSON(http.StatusOK, gin.H{
		"leads": items, "total": total, "page": page, "pageSize": leadsPageSize, "counts": counts,
	})
}

type auditListItem struct {
	ID        string   `json:"id"`
	TypedName *string  `json:"typedName"`
	TypedCity *string  `json:"typedCity"`
	Score     int      `json:"score"`
	Issues    []string `json:"issues"`
	Locale    string   `json:"locale"`
	MapsURL   string   `json:"mapsUrl"`
	CreatedAt string   `json:"createdAt"`
}

// GET /admin/audits?page=  every free check run on the site, newest first.
func (h *adminHandlers) listAudits(c *gin.Context) {
	page, err := strconv.Atoi(c.DefaultQuery("page", "1"))
	if err != nil || page < 1 || page > 100000 {
		page = 1
	}
	ctx := c.Request.Context()
	rows, err := h.store.ListAudits(ctx, db.ListAuditsParams{Lim: leadsPageSize, Off: int32((page - 1) * leadsPageSize)})
	if err != nil {
		h.internal(c, "list audits", err)
		return
	}
	total, err := h.store.CountAudits(ctx)
	if err != nil {
		h.internal(c, "count audits", err)
		return
	}
	items := make([]auditListItem, 0, len(rows))
	for _, r := range rows {
		items = append(items, auditListItem{
			ID: uuidString(r.ID), TypedName: textPtr(r.TypedName), TypedCity: textPtr(r.TypedCity),
			Score: int(r.Score), Issues: r.Issues, Locale: r.Locale,
			MapsURL:   "https://www.google.com/maps/place/?q=place_id:" + url.QueryEscape(r.PlaceID),
			CreatedAt: timeString(r.CreatedAt),
		})
	}
	c.JSON(http.StatusOK, gin.H{"audits": items, "total": total, "page": page, "pageSize": leadsPageSize})
}

type leadAudit struct {
	ID        string   `json:"id"`
	Score     int      `json:"score"`
	Issues    []string `json:"issues"`
	MapsURL   string   `json:"mapsUrl"`
	CreatedAt string   `json:"createdAt"`
}

type leadDetail struct {
	ID           string     `json:"id"`
	Source       string     `json:"source"`
	Name         string     `json:"name"`
	BusinessName *string    `json:"businessName"`
	Email        string     `json:"email"`
	Phone        *string    `json:"phone"`
	Message      *string    `json:"message"`
	Locale       string     `json:"locale"`
	ConsentAt    string     `json:"consentAt"`
	Status       string     `json:"status"`
	Notes        string     `json:"notes"`
	CreatedAt    string     `json:"createdAt"`
	UpdatedAt    string     `json:"updatedAt"`
	Audit        *leadAudit `json:"audit"`
}

func toLeadDetail(r db.GetLeadRow) leadDetail {
	d := leadDetail{
		ID: uuidString(r.ID), Source: r.Source, Name: r.Name, BusinessName: textPtr(r.BusinessName),
		Email: r.Email, Phone: textPtr(r.Phone), Message: textPtr(r.Message), Locale: r.Locale,
		ConsentAt: timeString(r.ConsentAt), Status: r.Status, Notes: r.Notes.String,
		CreatedAt: timeString(r.CreatedAt), UpdatedAt: timeString(r.UpdatedAt),
	}
	if r.AuditID.Valid && r.AuditScore.Valid {
		issues := r.AuditIssues
		if issues == nil {
			issues = []string{}
		}
		d.Audit = &leadAudit{
			ID: uuidString(r.AuditID), Score: int(r.AuditScore.Int16), Issues: issues,
			MapsURL:   "https://www.google.com/maps/place/?q=place_id:" + url.QueryEscape(r.AuditPlaceID.String),
			CreatedAt: timeString(r.AuditCreatedAt),
		}
	}
	return d
}

// GET /admin/leads/:id
func (h *adminHandlers) getLead(c *gin.Context) {
	id, ok := parseLeadID(c)
	if !ok {
		return
	}
	row, err := h.store.GetLead(c.Request.Context(), id)
	if errors.Is(err, pgx.ErrNoRows) {
		writeError(c, http.StatusNotFound, codeNotFound, "Lead not found.", nil)
		return
	}
	if err != nil {
		h.internal(c, "get lead", err)
		return
	}
	c.JSON(http.StatusOK, toLeadDetail(row))
}

type updateLeadRequest struct {
	Status *string `json:"status"`
	Notes  *string `json:"notes"`
}

// PATCH /admin/leads/:id  { status?, notes? }
func (h *adminHandlers) updateLead(c *gin.Context) {
	id, ok := parseLeadID(c)
	if !ok {
		return
	}
	var req updateLeadRequest
	if err := c.ShouldBindJSON(&req); err != nil || (req.Status == nil && req.Notes == nil) {
		writeError(c, http.StatusBadRequest, codeValidation, "Send a status or notes.", nil)
		return
	}
	arg := db.UpdateLeadParams{ID: id}
	if req.Status != nil {
		if !validStatus(*req.Status) {
			writeError(c, http.StatusBadRequest, codeValidation, "Unknown status.", map[string]any{"field": "status"})
			return
		}
		arg.Status = pgtype.Text{String: *req.Status, Valid: true}
	}
	if req.Notes != nil {
		if len([]rune(*req.Notes)) > maxNotesLen {
			writeError(c, http.StatusBadRequest, codeValidation, "Notes are too long (max 5000 characters).",
				map[string]any{"field": "notes"})
			return
		}
		arg.Notes = pgtype.Text{String: *req.Notes, Valid: true}
	}

	ctx := c.Request.Context()
	if _, err := h.store.UpdateLead(ctx, arg); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, codeNotFound, "Lead not found.", nil)
			return
		}
		h.internal(c, "update lead", err)
		return
	}
	row, err := h.store.GetLead(ctx, id)
	if err != nil {
		h.internal(c, "get lead after update", err)
		return
	}
	c.JSON(http.StatusOK, toLeadDetail(row))
}

// DELETE /admin/leads/:id  (GDPR erasure)
func (h *adminHandlers) deleteLead(c *gin.Context) {
	id, ok := parseLeadID(c)
	if !ok {
		return
	}
	n, err := h.store.DeleteLead(c.Request.Context(), id)
	if err != nil {
		h.internal(c, "delete lead", err)
		return
	}
	if n == 0 {
		writeError(c, http.StatusNotFound, codeNotFound, "Lead not found.", nil)
		return
	}
	h.logger.InfoContext(c, "admin: lead deleted", "lead_id", uuidString(id))
	c.Status(http.StatusNoContent)
}

// GET /admin/leads/export.csv
func (h *adminHandlers) exportCSV(c *gin.Context) {
	rows, err := h.store.ExportLeads(c.Request.Context())
	if err != nil {
		h.internal(c, "export leads", err)
		return
	}
	c.Header("Content-Type", "text/csv; charset=utf-8")
	c.Header("Content-Disposition", `attachment; filename="leads-`+time.Now().Format("2006-01-02")+`.csv"`)
	c.Status(http.StatusOK)
	// BOM so Excel opens Greek and Russian text correctly.
	_, _ = c.Writer.WriteString("\xEF\xBB\xBF")
	w := csv.NewWriter(c.Writer)
	_ = w.Write([]string{"id", "created_at", "source", "status", "name", "business_name", "email", "phone",
		"message", "locale", "notes", "audit_score", "google_maps"})
	for _, r := range rows {
		score, maps := "", ""
		if r.AuditScore.Valid {
			score = strconv.Itoa(int(r.AuditScore.Int16))
		}
		if r.AuditPlaceID.Valid {
			maps = "https://www.google.com/maps/place/?q=place_id:" + url.QueryEscape(r.AuditPlaceID.String)
		}
		rec := []string{uuidString(r.ID), timeString(r.CreatedAt), r.Source, r.Status, r.Name,
			r.BusinessName.String, r.Email, r.Phone.String, r.Message.String, r.Locale, r.Notes.String, score, maps}
		for i := range rec {
			rec[i] = csvSafe(rec[i])
		}
		_ = w.Write(rec)
	}
	w.Flush()
}

// csvSafe stops spreadsheet apps from running user-entered text as a formula.
func csvSafe(s string) string {
	if s != "" && strings.ContainsRune("=+-@\t\r", rune(s[0])) {
		return "'" + s
	}
	return s
}

// --- helpers ---

func (h *adminHandlers) internal(c *gin.Context, what string, err error) {
	h.logger.ErrorContext(c, "admin: "+what+" failed", "err", err)
	writeError(c, http.StatusInternalServerError, codeInternal, "Something went wrong.", nil)
}

func parseLeadID(c *gin.Context) (pgtype.UUID, bool) {
	var id pgtype.UUID
	if err := id.Scan(c.Param("id")); err != nil {
		writeError(c, http.StatusNotFound, codeNotFound, "Lead not found.", nil)
		return id, false
	}
	return id, true
}

func textPtr(t pgtype.Text) *string {
	if !t.Valid {
		return nil
	}
	return &t.String
}

func int2Ptr(n pgtype.Int2) *int {
	if !n.Valid {
		return nil
	}
	v := int(n.Int16)
	return &v
}

func timeString(t pgtype.Timestamptz) string {
	if !t.Valid {
		return ""
	}
	return t.Time.UTC().Format(time.RFC3339)
}
