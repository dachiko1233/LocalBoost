package audit

import (
	"slices"
	"testing"

	"github.com/rankinglocal/backend/internal/google"
)

func TestWeightsSumTo100(t *testing.T) {
	w := DefaultWeights
	sum := w.Operational + w.Phone + w.Website + w.Hours + w.Description + w.Photos + w.Rating + w.Reviews + w.Competitors
	if sum != 100 {
		t.Fatalf("weights sum to %d, want 100", sum)
	}
}

func TestTiers(t *testing.T) {
	tests := []struct {
		name string
		fn   func(float64, int) int
		in   float64
		max  int
		want int
	}{
		{"photos 0", PhotoPoints, 0, 15, 0},
		{"photos 1", PhotoPoints, 1, 15, 5},
		{"photos 4", PhotoPoints, 4, 15, 5},
		{"photos 5", PhotoPoints, 5, 15, 10},
		{"photos 9", PhotoPoints, 9, 15, 10},
		{"photos 10", PhotoPoints, 10, 15, 15},
		{"rating 3.4", RatingPoints, 3.4, 15, 0},
		{"rating 3.5", RatingPoints, 3.5, 15, 5},
		{"rating 4.0", RatingPoints, 4.0, 15, 10},
		{"rating 4.49", RatingPoints, 4.49, 15, 10},
		{"rating 4.5", RatingPoints, 4.5, 15, 15},
		{"reviews 4", ReviewPoints, 4, 20, 0},
		{"reviews 5", ReviewPoints, 5, 20, 5},
		{"reviews 20", ReviewPoints, 20, 20, 10},
		{"reviews 50", ReviewPoints, 50, 20, 15},
		{"reviews 99", ReviewPoints, 99, 20, 15},
		{"reviews 100", ReviewPoints, 100, 20, 20},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := tt.fn(tt.in, tt.max); got != tt.want {
				t.Fatalf("got %d, want %d", got, tt.want)
			}
		})
	}
}

func TestScore(t *testing.T) {
	yes, no := ptr(true), ptr(false)
	full := Input{
		Operational: yes, HasPhone: yes, HasWebsite: yes, HasHours: yes, HasDescription: yes,
		PhotoCount: ptr(10), Rating: ptr(4.7), ReviewCount: ptr(150), CompetitorAvgReviews: ptr(80.0),
	}

	tests := []struct {
		name       string
		in         Input
		wantScore  int
		wantIssues []string
	}{
		{"perfect", full, 100, nil},
		{
			name: "empty profile",
			in: Input{
				Operational: no, HasPhone: no, HasWebsite: no, HasHours: no, HasDescription: no,
				PhotoCount: ptr(0), ReviewCount: ptr(0), Rating: ptr(1.0), CompetitorAvgReviews: ptr(10.0),
			},
			wantScore: 0,
			wantIssues: []string{"NOT_OPERATIONAL", "NO_PHONE", "NO_WEBSITE", "NO_HOURS", "NO_DESCRIPTION",
				"FEW_PHOTOS", "LOW_RATING", "LOW_REVIEW_COUNT", "BEHIND_COMPETITORS"},
		},
		{
			name: "typical small cafe",
			// 5+5+0+10+0 + photos 3 → 5 + rating 4.2 → 10 + reviews 12 → 5 + behind → 0 = 40
			in: Input{
				Operational: yes, HasPhone: yes, HasWebsite: no, HasHours: yes, HasDescription: no,
				PhotoCount: ptr(3), Rating: ptr(4.2), ReviewCount: ptr(12), CompetitorAvgReviews: ptr(60.0),
			},
			wantScore:  40,
			wantIssues: []string{"NO_WEBSITE", "NO_DESCRIPTION", "FEW_PHOTOS", "LOW_RATING", "LOW_REVIEW_COUNT", "BEHIND_COMPETITORS"},
		},
		{
			name: "no competitors: rescaled over 90",
			// everything perfect except competitor check unknown → 90/90 = 100
			in:         withoutCompetitors(full),
			wantScore:  100,
			wantIssues: nil,
		},
		{
			name: "rescaling with missing fields",
			// known: website(10) passed, hours(10) failed → 10/20 = 50
			in:         Input{HasWebsite: yes, HasHours: no},
			wantScore:  50,
			wantIssues: []string{"NO_HOURS"},
		},
		{"nothing known", Input{}, 0, nil},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := Score(tt.in, DefaultWeights)
			if got.Score != tt.wantScore {
				t.Errorf("score = %d, want %d (checks %+v)", got.Score, tt.wantScore, got.Checks)
			}
			if !slices.Equal(got.Issues, tt.wantIssues) && !(len(got.Issues) == 0 && len(tt.wantIssues) == 0) {
				t.Errorf("issues = %v, want %v", got.Issues, tt.wantIssues)
			}
			if len(got.Checks) != 9 {
				t.Errorf("got %d checks, want 9", len(got.Checks))
			}
		})
	}
}

func withoutCompetitors(in Input) Input {
	in.CompetitorAvgReviews = nil
	return in
}

func TestInputFromPlace(t *testing.T) {
	rating := 4.6
	tests := []struct {
		name            string
		place           google.Place
		competitors     []google.Place
		wantRatingKnown bool
		wantOperational *bool
		wantCompAvg     *float64
	}{
		{
			name:            "no reviews: rating could not be checked",
			place:           google.Place{Rating: &rating, BusinessStatus: "OPERATIONAL"},
			wantRatingKnown: false,
			wantOperational: ptr(true),
		},
		{
			name:            "reviews present, status missing",
			place:           google.Place{Rating: &rating, UserRatingCount: ptr(30)},
			competitors:     []google.Place{{UserRatingCount: ptr(10)}, {UserRatingCount: ptr(50)}, {}},
			wantRatingKnown: true,
			wantCompAvg:     ptr(30.0),
		},
		{
			name:            "closed",
			place:           google.Place{BusinessStatus: "CLOSED_TEMPORARILY"},
			wantOperational: ptr(false),
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			in := InputFromPlace(tt.place, tt.competitors)
			if (in.Rating != nil) != tt.wantRatingKnown {
				t.Errorf("rating known = %v, want %v", in.Rating != nil, tt.wantRatingKnown)
			}
			if !eqPtr(in.Operational, tt.wantOperational) {
				t.Errorf("operational = %v, want %v", deref(in.Operational), deref(tt.wantOperational))
			}
			if !eqPtr(in.CompetitorAvgReviews, tt.wantCompAvg) {
				t.Errorf("competitor avg = %v, want %v", deref(in.CompetitorAvgReviews), deref(tt.wantCompAvg))
			}
		})
	}
}

func eqPtr[T comparable](a, b *T) bool {
	if a == nil || b == nil {
		return a == b
	}
	return *a == *b
}

func deref[T any](p *T) any {
	if p == nil {
		return nil
	}
	return *p
}
