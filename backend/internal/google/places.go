// Package google is a minimal client for the Google Places API (New).
// Every request sends a field mask so we only pay for the fields we use.
// Responses are cached in memory for at most 15 minutes (Google Maps Platform Terms);
// nothing from Places is persisted.
package google

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

// Place holds the Places fields the audit needs. Pointer fields are nil when Google
// did not return them.
type Place struct {
	ID              string   `json:"id"`
	Name            string   `json:"name"`
	Address         string   `json:"address"`
	Lat             float64  `json:"lat"`
	Lng             float64  `json:"lng"`
	PrimaryType     string   `json:"primaryType"`
	PrimaryTypeName string   `json:"primaryTypeName"`
	Types           []string `json:"types"`
	BusinessStatus  string   `json:"businessStatus"`
	Rating          *float64 `json:"rating"`
	UserRatingCount *int     `json:"userRatingCount"`
	PhotoCount      *int     `json:"photoCount"` // at most 10; nil when Google sent no photo data
	HasHours        bool     `json:"hasHours"`
	Website         string   `json:"website"`
	Phone           string   `json:"phone"`
	Description     string   `json:"description"`
	MapsURI         string   `json:"mapsUri"`
}

// Candidate is a lightweight search result shown so the user can pick their business.
type Candidate struct {
	ID      string `json:"placeId"`
	Name    string `json:"name"`
	Address string `json:"address"`
}

// Client is what the rest of the app depends on, so tests can use a fake.
type Client interface {
	Search(ctx context.Context, query, lang string) ([]Candidate, error)
	Details(ctx context.Context, placeID, lang string) (Place, error)
	Nearby(ctx context.Context, p Place, lang string, max int) ([]Place, error)
}

// ErrNotFound is returned when Google has no place for the given ID.
var ErrNotFound = errors.New("place not found")

const baseURL = "https://places.googleapis.com/v1"

// Field masks: keep these as small as possible (they decide the billing tier).
var (
	searchMask = strings.Join([]string{
		"places.id", "places.displayName", "places.formattedAddress",
	}, ",")

	detailFields = []string{
		"id", "displayName", "formattedAddress", "location", "types", "primaryType",
		"primaryTypeDisplayName", "rating", "userRatingCount", "photos", "regularOpeningHours",
		"websiteUri", "nationalPhoneNumber", "editorialSummary", "businessStatus", "googleMapsUri",
	}
	detailsMask = strings.Join(detailFields, ",")
	nearbyMask  = "places." + strings.Join(detailFields, ",places.")
)

type HTTPClient struct {
	apiKey string
	http   *http.Client
	cache  *cache
	base   string
}

func NewHTTPClient(apiKey string) *HTTPClient {
	return &HTTPClient{
		apiKey: apiKey,
		http:   &http.Client{Timeout: 10 * time.Second},
		cache:  newCache(15 * time.Minute),
		base:   baseURL,
	}
}

func (c *HTTPClient) Search(ctx context.Context, query, lang string) ([]Candidate, error) {
	key := "search|" + lang + "|" + strings.ToLower(query)
	if v, ok := c.cache.get(key); ok {
		return v.([]Candidate), nil
	}
	body := map[string]any{
		"textQuery":      query,
		"languageCode":   lang,
		"regionCode":     "CY",
		"maxResultCount": 5,
	}
	var resp struct {
		Places []apiPlace `json:"places"`
	}
	if err := c.do(ctx, http.MethodPost, "/places:searchText", searchMask, body, &resp); err != nil {
		return nil, err
	}
	out := make([]Candidate, 0, len(resp.Places))
	for _, p := range resp.Places {
		out = append(out, Candidate{ID: p.ID, Name: p.DisplayName.Text, Address: p.FormattedAddress})
	}
	c.cache.set(key, out)
	return out, nil
}

func (c *HTTPClient) Details(ctx context.Context, placeID, lang string) (Place, error) {
	key := "details|" + lang + "|" + placeID
	if v, ok := c.cache.get(key); ok {
		return v.(Place), nil
	}
	path := "/places/" + url.PathEscape(placeID) + "?languageCode=" + url.QueryEscape(lang)
	var p apiPlace
	if err := c.do(ctx, http.MethodGet, path, detailsMask, nil, &p); err != nil {
		return Place{}, err
	}
	place := p.toPlace()
	c.cache.set(key, place)
	return place, nil
}

// Nearby returns up to max places of the same primary type around p, excluding p itself.
func (c *HTTPClient) Nearby(ctx context.Context, p Place, lang string, max int) ([]Place, error) {
	if p.PrimaryType == "" || (p.Lat == 0 && p.Lng == 0) {
		return nil, nil
	}
	key := fmt.Sprintf("nearby|%s|%s|%d", lang, p.ID, max)
	if v, ok := c.cache.get(key); ok {
		return v.([]Place), nil
	}
	body := map[string]any{
		"includedPrimaryTypes": []string{p.PrimaryType},
		"maxResultCount":       max + 1, // +1 because the business itself is usually in the list
		"languageCode":         lang,
		"rankPreference":       "POPULARITY",
		"locationRestriction": map[string]any{
			"circle": map[string]any{
				"center": map[string]float64{"latitude": p.Lat, "longitude": p.Lng},
				"radius": 2000.0,
			},
		},
	}
	var resp struct {
		Places []apiPlace `json:"places"`
	}
	if err := c.do(ctx, http.MethodPost, "/places:searchNearby", nearbyMask, body, &resp); err != nil {
		return nil, err
	}
	out := make([]Place, 0, max)
	for _, ap := range resp.Places {
		if ap.ID == p.ID || len(out) == max {
			continue
		}
		out = append(out, ap.toPlace())
	}
	c.cache.set(key, out)
	return out, nil
}

func (c *HTTPClient) do(ctx context.Context, method, path, mask string, body, dst any) error {
	var r io.Reader
	if body != nil {
		b, err := json.Marshal(body)
		if err != nil {
			return err
		}
		r = bytes.NewReader(b)
	}
	req, err := http.NewRequestWithContext(ctx, method, c.base+path, r)
	if err != nil {
		return err
	}
	req.Header.Set("X-Goog-Api-Key", c.apiKey)
	req.Header.Set("X-Goog-FieldMask", mask)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}

	resp, err := c.http.Do(req)
	if err != nil {
		return fmt.Errorf("places %s: %w", path, err)
	}
	defer func() { _ = resp.Body.Close() }()

	data, err := io.ReadAll(io.LimitReader(resp.Body, 2<<20))
	if err != nil {
		return err
	}
	if resp.StatusCode == http.StatusNotFound ||
		(resp.StatusCode == http.StatusBadRequest && bytes.Contains(data, []byte("INVALID_ARGUMENT")) && strings.HasPrefix(path, "/places/")) {
		return ErrNotFound
	}
	if resp.StatusCode != http.StatusOK {
		var e struct {
			Error struct {
				Message string `json:"message"`
				Status  string `json:"status"`
			} `json:"error"`
		}
		_ = json.Unmarshal(data, &e)
		return fmt.Errorf("places %s: %d %s: %s", strings.SplitN(path, "?", 2)[0], resp.StatusCode, e.Error.Status, e.Error.Message)
	}
	return json.Unmarshal(data, dst)
}

// apiPlace mirrors the subset of the Places API (New) response we request.
type apiPlace struct {
	ID               string `json:"id"`
	FormattedAddress string `json:"formattedAddress"`
	DisplayName      struct {
		Text string `json:"text"`
	} `json:"displayName"`
	Location struct {
		Latitude  float64 `json:"latitude"`
		Longitude float64 `json:"longitude"`
	} `json:"location"`
	Types                  []string `json:"types"`
	PrimaryType            string   `json:"primaryType"`
	PrimaryTypeDisplayName struct {
		Text string `json:"text"`
	} `json:"primaryTypeDisplayName"`
	Rating              *float64          `json:"rating"`
	UserRatingCount     *int              `json:"userRatingCount"`
	Photos              []json.RawMessage `json:"photos"`
	RegularOpeningHours *json.RawMessage  `json:"regularOpeningHours"`
	WebsiteURI          string            `json:"websiteUri"`
	NationalPhoneNumber string            `json:"nationalPhoneNumber"`
	EditorialSummary    struct {
		Text string `json:"text"`
	} `json:"editorialSummary"`
	BusinessStatus string `json:"businessStatus"`
	GoogleMapsURI  string `json:"googleMapsUri"`
}

func (a apiPlace) toPlace() Place {
	return Place{
		ID:              a.ID,
		Name:            a.DisplayName.Text,
		Address:         a.FormattedAddress,
		Lat:             a.Location.Latitude,
		Lng:             a.Location.Longitude,
		PrimaryType:     a.PrimaryType,
		PrimaryTypeName: a.PrimaryTypeDisplayName.Text,
		Types:           a.Types,
		BusinessStatus:  a.BusinessStatus,
		Rating:          a.Rating,
		UserRatingCount: a.UserRatingCount,
		PhotoCount:      photoCount(a.Photos),
		HasHours:        a.RegularOpeningHours != nil,
		Website:         a.WebsiteURI,
		Phone:           a.NationalPhoneNumber,
		Description:     a.EditorialSummary.Text,
		MapsURI:         a.GoogleMapsURI,
	}
}

// photoCount is nil when the response has no photos field at all. Google omits it both for
// places without photos and when photo data isn't available to the key, so we can't tell
// those apart and treat it as "could not check" rather than zero.
func photoCount(photos []json.RawMessage) *int {
	if len(photos) == 0 {
		return nil
	}
	n := len(photos)
	return &n
}
