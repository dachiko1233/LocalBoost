package http

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/rankinglocal/backend/internal/config"
	"github.com/rankinglocal/backend/internal/db"
	"github.com/rankinglocal/backend/internal/google"
)

type fakePlaces struct {
	candidates  []google.Candidate
	place       google.Place
	detailsErr  error
	competitors []google.Place
	lastQuery   string
}

func (f *fakePlaces) Search(_ context.Context, q, _ string) ([]google.Candidate, error) {
	f.lastQuery = q
	return f.candidates, nil
}

func (f *fakePlaces) Details(context.Context, string, string) (google.Place, error) {
	return f.place, f.detailsErr
}

func (f *fakePlaces) Nearby(context.Context, google.Place, string, int) ([]google.Place, error) {
	return f.competitors, nil
}

type fakeStore struct{ saved []db.CreateAuditParams }

func (s *fakeStore) CreateAudit(_ context.Context, p db.CreateAuditParams) (db.CreateAuditRow, error) {
	s.saved = append(s.saved, p)
	var row db.CreateAuditRow
	row.ID.Valid = true
	return row, nil
}

func testRouter(places google.Client, store AuditStore, perHour int) http.Handler {
	cfg := config.Config{AppEnv: "test", FrontendURL: "http://localhost:3000", RateLimitAuditPerHour: perHour, IPHashSalt: "test-salt-123456"}
	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	return newRouter(cfg, logger, Deps{DB: fakePinger{}, Audits: store, Places: places})
}

func do(h http.Handler, method, path, body string) *httptest.ResponseRecorder {
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	h.ServeHTTP(rec, req)
	return rec
}

func TestAuditSearch(t *testing.T) {
	fp := &fakePlaces{candidates: []google.Candidate{{ID: "p1", Name: "Kafé Thalassa", Address: "Limassol"}}}
	h := testRouter(fp, &fakeStore{}, 10)

	rec := do(h, http.MethodGet, "/api/v1/audit/search?q=Kaf%C3%A9+Thalassa&city=Limassol&locale=el", "")
	if rec.Code != http.StatusOK {
		t.Fatalf("status %d: %s", rec.Code, rec.Body)
	}
	if fp.lastQuery != "Kafé Thalassa, Limassol" {
		t.Errorf("query = %q", fp.lastQuery)
	}
	if !strings.Contains(rec.Body.String(), `"placeId":"p1"`) {
		t.Errorf("body = %s", rec.Body)
	}

	if rec := do(h, http.MethodGet, "/api/v1/audit/search?q=a", ""); rec.Code != http.StatusBadRequest {
		t.Errorf("short query: status %d", rec.Code)
	}
}

func TestAuditCreate(t *testing.T) {
	rating, many, few, ten := 4.7, 150, 20, 10
	fp := &fakePlaces{
		place: google.Place{
			ID: "p1", Name: "Kafé Thalassa", BusinessStatus: "OPERATIONAL", Phone: "25 000000",
			HasHours: true, PhotoCount: &ten, Rating: &rating, UserRatingCount: &many,
		},
		competitors: []google.Place{{Name: "Next door", UserRatingCount: &few}},
	}
	store := &fakeStore{}
	h := testRouter(fp, store, 10)

	rec := do(h, http.MethodPost, "/api/v1/audit", `{"placeId":"p1","locale":"ru","query":"  Kafe Thalassa ","city":"Limassol"}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("status %d: %s", rec.Code, rec.Body)
	}
	var body struct {
		Score       int      `json:"score"`
		Issues      []string `json:"issues"`
		Competitors []struct {
			Name string `json:"name"`
		} `json:"competitors"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	// Missing website (10) + description (10) → 80/100.
	if body.Score != 80 {
		t.Errorf("score = %d, want 80", body.Score)
	}
	if strings.Join(body.Issues, ",") != "NO_WEBSITE,NO_DESCRIPTION" {
		t.Errorf("issues = %v", body.Issues)
	}
	if len(body.Competitors) != 1 {
		t.Errorf("competitors = %v", body.Competitors)
	}

	if len(store.saved) != 1 {
		t.Fatalf("saved %d audits", len(store.saved))
	}
	s := store.saved[0]
	if s.TypedName.String != "Kafe Thalassa" || s.TypedCity.String != "Limassol" {
		t.Errorf("typed name/city = %q / %q", s.TypedName.String, s.TypedCity.String)
	}
	if s.PlaceID != "p1" || s.Score != 80 || s.Locale != "ru" || !s.IpHash.Valid || s.IpHash.String == "" {
		t.Errorf("saved %+v", s)
	}
	if strings.Contains(s.IpHash.String, "192.0.2.1") {
		t.Error("raw IP stored")
	}
}

func TestAuditCreateErrors(t *testing.T) {
	tests := []struct {
		name   string
		places google.Client
		body   string
		want   int
		code   string
	}{
		{"missing placeId", &fakePlaces{}, `{}`, http.StatusBadRequest, codeValidation},
		{"unknown place", &fakePlaces{detailsErr: google.ErrNotFound}, `{"placeId":"x"}`, http.StatusNotFound, codeNotFound},
		{"google down", &fakePlaces{detailsErr: errors.New("boom")}, `{"placeId":"x"}`, http.StatusBadGateway, codeUpstream},
		{"not configured", nil, `{"placeId":"x"}`, http.StatusServiceUnavailable, codeNotConfigured},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := do(testRouter(tt.places, &fakeStore{}, 10), http.MethodPost, "/api/v1/audit", tt.body)
			if rec.Code != tt.want || !strings.Contains(rec.Body.String(), `"code":"`+tt.code+`"`) {
				t.Errorf("got %d %s, want %d %s", rec.Code, rec.Body, tt.want, tt.code)
			}
		})
	}
}

func TestAuditRateLimit(t *testing.T) {
	rating, n := 4.0, 10
	fp := &fakePlaces{place: google.Place{ID: "p1", Rating: &rating, UserRatingCount: &n}}
	h := testRouter(fp, &fakeStore{}, 2)
	for i := range 2 {
		if rec := do(h, http.MethodPost, "/api/v1/audit", `{"placeId":"p1"}`); rec.Code != http.StatusOK {
			t.Fatalf("request %d: %d", i, rec.Code)
		}
	}
	if rec := do(h, http.MethodPost, "/api/v1/audit", `{"placeId":"p1"}`); rec.Code != http.StatusTooManyRequests {
		t.Fatalf("3rd request: %d, want 429", rec.Code)
	}
}

func TestNameFromMapsURL(t *testing.T) {
	tests := map[string]string{
		"https://www.google.com/maps/place/Kaf%C3%A9+Thalassa/@34.6,33.0,17z/data=x": "Kafé Thalassa",
		"https://maps.app.goo.gl/abc":          "",
		"Kafé Thalassa":                        "",
		"https://evil.example/maps/place/Foo/": "",
	}
	for in, want := range tests {
		if got := nameFromMapsURL(in); got != want {
			t.Errorf("nameFromMapsURL(%q) = %q, want %q", in, got, want)
		}
	}
}
