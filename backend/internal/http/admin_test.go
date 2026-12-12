package http

import (
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/rankinglocal/backend/internal/auth"
	"github.com/rankinglocal/backend/internal/config"
	"github.com/rankinglocal/backend/internal/db"
)

// fakeAdminStore keeps sessions and leads in memory.
type fakeAdminStore struct {
	mu       sync.Mutex
	sessions map[string]time.Time
	leads    map[pgtype.UUID]db.GetLeadRow
}

func newFakeAdminStore(leads ...db.GetLeadRow) *fakeAdminStore {
	s := &fakeAdminStore{sessions: map[string]time.Time{}, leads: map[pgtype.UUID]db.GetLeadRow{}}
	for _, l := range leads {
		s.leads[l.ID] = l
	}
	return s
}

func (f *fakeAdminStore) CreateAdminSession(_ context.Context, a db.CreateAdminSessionParams) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.sessions[a.ID] = a.ExpiresAt.Time
	return nil
}

func (f *fakeAdminStore) GetAdminSession(_ context.Context, id string) (db.AdminSession, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	exp, ok := f.sessions[id]
	if !ok || time.Now().After(exp) {
		return db.AdminSession{}, pgx.ErrNoRows
	}
	return db.AdminSession{ID: id}, nil
}

func (f *fakeAdminStore) DeleteAdminSession(_ context.Context, id string) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	delete(f.sessions, id)
	return nil
}

func (f *fakeAdminStore) DeleteExpiredAdminSessions(context.Context) error { return nil }

func (f *fakeAdminStore) ListLeads(_ context.Context, a db.ListLeadsParams) ([]db.ListLeadsRow, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	var out []db.ListLeadsRow
	for _, l := range f.leads {
		if a.Status == "" || l.Status == a.Status {
			out = append(out, db.ListLeadsRow{ID: l.ID, Name: l.Name, Email: l.Email, Status: l.Status})
		}
	}
	return out, nil
}

func (f *fakeAdminStore) CountLeads(ctx context.Context, a db.CountLeadsParams) (int64, error) {
	rows, _ := f.ListLeads(ctx, db.ListLeadsParams{Status: a.Status})
	return int64(len(rows)), nil
}

func (f *fakeAdminStore) CountLeadsByStatus(context.Context) ([]db.CountLeadsByStatusRow, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	m := map[string]int64{}
	for _, l := range f.leads {
		m[l.Status]++
	}
	var out []db.CountLeadsByStatusRow
	for s, n := range m {
		out = append(out, db.CountLeadsByStatusRow{Status: s, Total: n})
	}
	return out, nil
}

func (f *fakeAdminStore) GetLead(_ context.Context, id pgtype.UUID) (db.GetLeadRow, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	l, ok := f.leads[id]
	if !ok {
		return db.GetLeadRow{}, pgx.ErrNoRows
	}
	return l, nil
}

func (f *fakeAdminStore) UpdateLead(_ context.Context, a db.UpdateLeadParams) (db.UpdateLeadRow, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	l, ok := f.leads[a.ID]
	if !ok {
		return db.UpdateLeadRow{}, pgx.ErrNoRows
	}
	if a.Status.Valid {
		l.Status = a.Status.String
	}
	if a.Notes.Valid {
		l.Notes = a.Notes
	}
	f.leads[a.ID] = l
	return db.UpdateLeadRow{ID: l.ID, Status: l.Status, Notes: l.Notes}, nil
}

func (f *fakeAdminStore) DeleteLead(_ context.Context, id pgtype.UUID) (int64, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	if _, ok := f.leads[id]; !ok {
		return 0, nil
	}
	delete(f.leads, id)
	return 1, nil
}

func (f *fakeAdminStore) ListAudits(context.Context, db.ListAuditsParams) ([]db.ListAuditsRow, error) {
	return []db.ListAuditsRow{}, nil
}

func (f *fakeAdminStore) CountAudits(context.Context) (int64, error) { return 0, nil }

func (f *fakeAdminStore) ListSubscriptions(context.Context, db.ListSubscriptionsParams) ([]db.ListSubscriptionsRow, error) {
	return nil, nil
}

func (f *fakeAdminStore) CountSubscriptions(context.Context) (int64, error) { return 0, nil }

func (f *fakeAdminStore) ListPaymentEvents(context.Context, int32) ([]db.ListPaymentEventsRow, error) {
	return nil, nil
}

func (f *fakeAdminStore) ExportLeads(context.Context) ([]db.ExportLeadsRow, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	var out []db.ExportLeadsRow
	for _, l := range f.leads {
		out = append(out, db.ExportLeadsRow{ID: l.ID, Name: l.Name, Email: l.Email, Status: l.Status})
	}
	return out, nil
}

const (
	testFrontend = "http://localhost:3000"
	testEmail    = "owner@example.com"
	testPassword = "correct horse battery"
	testLeadID   = "01936f8e-0000-7000-8000-000000000001"
)

func testLead() db.GetLeadRow {
	var id pgtype.UUID
	_ = id.Scan(testLeadID)
	return db.GetLeadRow{ID: id, Source: "contact", Name: "=HYPERLINK(evil)", Email: "maria@example.com", Status: "new"}
}

func adminRouter(t *testing.T, store AdminStore, withAdmin bool) http.Handler {
	t.Helper()
	cfg := config.Config{AppEnv: "test", FrontendURL: testFrontend, SessionSecret: "test-secret"}
	if withAdmin {
		hash, err := auth.HashPassword(testPassword)
		if err != nil {
			t.Fatal(err)
		}
		cfg.AdminEmail, cfg.AdminPasswordHash = testEmail, hash
	}
	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	return newRouter(cfg, logger, Deps{DB: fakePinger{}, Admin: store})
}

func adminDo(r http.Handler, method, path, body string, cookie *http.Cookie, origin string) *httptest.ResponseRecorder {
	var rd io.Reader
	if body != "" {
		rd = strings.NewReader(body)
	}
	req := httptest.NewRequest(method, path, rd)
	if body != "" {
		req.Header.Set("Content-Type", "application/json")
	}
	if cookie != nil {
		req.AddCookie(cookie)
	}
	if origin != "" {
		req.Header.Set("Origin", origin)
	}
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)
	return rec
}

func login(t *testing.T, r http.Handler) *http.Cookie {
	t.Helper()
	rec := adminDo(r, http.MethodPost, "/api/v1/admin/login",
		`{"email":"Owner@Example.com ","password":"`+testPassword+`"}`, nil, testFrontend)
	if rec.Code != http.StatusOK {
		t.Fatalf("login status = %d; body %s", rec.Code, rec.Body)
	}
	for _, c := range rec.Result().Cookies() {
		if c.Name == sessionCookie {
			if !c.HttpOnly || c.SameSite != http.SameSiteLaxMode || c.Path != sessionPath {
				t.Fatalf("cookie flags wrong: %+v", c)
			}
			return c
		}
	}
	t.Fatal("no session cookie set")
	return nil
}

func TestAdminDisabled(t *testing.T) {
	r := adminRouter(t, newFakeAdminStore(), false)
	rec := adminDo(r, http.MethodPost, "/api/v1/admin/login", `{"email":"a@b.c","password":"x"}`, nil, "")
	if rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("status = %d, want 503", rec.Code)
	}
}

func TestAdminLogin(t *testing.T) {
	r := adminRouter(t, newFakeAdminStore(), true)
	for _, body := range []string{
		`{"email":"owner@example.com","password":"wrong password"}`,
		`{"email":"someone@example.com","password":"` + testPassword + `"}`,
		`{}`,
	} {
		rec := adminDo(r, http.MethodPost, "/api/v1/admin/login", body, nil, "")
		if rec.Code != http.StatusUnauthorized && rec.Code != http.StatusBadRequest {
			t.Fatalf("%s: status = %d, want 401/400", body, rec.Code)
		}
	}
	cookie := login(t, r)

	if rec := adminDo(r, http.MethodGet, "/api/v1/admin/me", "", nil, ""); rec.Code != http.StatusUnauthorized {
		t.Fatalf("me without cookie = %d, want 401", rec.Code)
	}
	if rec := adminDo(r, http.MethodGet, "/api/v1/admin/me", "", cookie, ""); rec.Code != http.StatusOK {
		t.Fatalf("me with cookie = %d, want 200", rec.Code)
	}
	if rec := adminDo(r, http.MethodPost, "/api/v1/admin/logout", "", cookie, testFrontend); rec.Code != http.StatusNoContent {
		t.Fatalf("logout = %d", rec.Code)
	}
	if rec := adminDo(r, http.MethodGet, "/api/v1/admin/me", "", cookie, ""); rec.Code != http.StatusUnauthorized {
		t.Fatalf("me after logout = %d, want 401", rec.Code)
	}
}

func TestAdminLeads(t *testing.T) {
	store := newFakeAdminStore(testLead())
	r := adminRouter(t, store, true)
	cookie := login(t, r)
	path := "/api/v1/admin/leads/" + testLeadID

	rec := adminDo(r, http.MethodGet, "/api/v1/admin/leads?status=new", "", cookie, "")
	if rec.Code != http.StatusOK {
		t.Fatalf("list = %d; %s", rec.Code, rec.Body)
	}
	var list struct {
		Total  int              `json:"total"`
		Counts map[string]int64 `json:"counts"`
	}
	_ = json.Unmarshal(rec.Body.Bytes(), &list)
	if list.Total != 1 || list.Counts["new"] != 1 || list.Counts["all"] != 1 {
		t.Fatalf("list = %+v", list)
	}
	if rec := adminDo(r, http.MethodGet, "/api/v1/admin/leads?status=bogus", "", cookie, ""); rec.Code != http.StatusBadRequest {
		t.Fatalf("bad status filter = %d, want 400", rec.Code)
	}

	if rec := adminDo(r, http.MethodGet, path, "", cookie, ""); rec.Code != http.StatusOK {
		t.Fatalf("get = %d", rec.Code)
	}
	if rec := adminDo(r, http.MethodGet, "/api/v1/admin/leads/not-a-uuid", "", cookie, ""); rec.Code != http.StatusNotFound {
		t.Fatalf("get bad id = %d, want 404", rec.Code)
	}

	// Cross-site write is blocked even with a valid cookie.
	if rec := adminDo(r, http.MethodPatch, path, `{"status":"client"}`, cookie, "https://evil.example"); rec.Code != http.StatusForbidden {
		t.Fatalf("cross-origin patch = %d, want 403", rec.Code)
	}
	if rec := adminDo(r, http.MethodPatch, path, `{"status":"bogus"}`, cookie, testFrontend); rec.Code != http.StatusBadRequest {
		t.Fatalf("bad status = %d, want 400", rec.Code)
	}
	rec = adminDo(r, http.MethodPatch, path, `{"status":"contacted","notes":"Called, wants Grow"}`, cookie, testFrontend)
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"status":"contacted"`) ||
		!strings.Contains(rec.Body.String(), "wants Grow") {
		t.Fatalf("patch = %d; %s", rec.Code, rec.Body)
	}

	rec = adminDo(r, http.MethodGet, "/api/v1/admin/leads/export.csv", "", cookie, "")
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "'=HYPERLINK(evil)") {
		t.Fatalf("csv = %d; %s", rec.Code, rec.Body)
	}

	if rec := adminDo(r, http.MethodDelete, path, "", cookie, testFrontend); rec.Code != http.StatusNoContent {
		t.Fatalf("delete = %d", rec.Code)
	}
	if rec := adminDo(r, http.MethodDelete, path, "", cookie, testFrontend); rec.Code != http.StatusNotFound {
		t.Fatalf("delete again = %d, want 404", rec.Code)
	}
}
