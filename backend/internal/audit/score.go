// Package audit computes the visibility score. Everything here is pure: no I/O, no Google types
// in the scoring itself, so it can be tested exhaustively.
package audit

import "math"

// Check IDs double as issue codes when a check fails (see Issue).
const (
	CheckOperational = "operational"
	CheckPhone       = "phone"
	CheckWebsite     = "website"
	CheckHours       = "hours"
	CheckDescription = "description"
	CheckPhotos      = "photos"
	CheckRating      = "rating"
	CheckReviews     = "reviews"
	CheckCompetitors = "competitors"
)

// Issue codes returned to the frontend (mapped to localized recommendations there).
var issueCodes = map[string]string{
	CheckOperational: "NOT_OPERATIONAL",
	CheckPhone:       "NO_PHONE",
	CheckWebsite:     "NO_WEBSITE",
	CheckHours:       "NO_HOURS",
	CheckDescription: "NO_DESCRIPTION",
	CheckPhotos:      "FEW_PHOTOS",
	CheckRating:      "LOW_RATING",
	CheckReviews:     "LOW_REVIEW_COUNT",
	CheckCompetitors: "BEHIND_COMPETITORS",
}

// Weights is the single place where points are configured. They sum to 100.
type Weights struct {
	Operational, Phone, Website, Hours, Description, Photos, Rating, Reviews, Competitors int
}

var DefaultWeights = Weights{
	Operational: 5, Phone: 5, Website: 10, Hours: 10, Description: 10,
	Photos: 15, Rating: 15, Reviews: 20, Competitors: 10,
}

// Input is what the score is computed from. A nil pointer means "could not check":
// that check is skipped and the score is rescaled to 100 over the remaining checks.
type Input struct {
	Operational          *bool
	HasPhone             *bool
	HasWebsite           *bool
	HasHours             *bool
	HasDescription       *bool
	PhotoCount           *int
	Rating               *float64
	ReviewCount          *int
	CompetitorAvgReviews *float64
}

type Status string

const (
	Passed  Status = "passed"
	Partial Status = "partial" // some but not all points
	Failed  Status = "failed"
	Unknown Status = "unknown" // could not check; excluded from the score
)

type Check struct {
	ID     string `json:"id"`
	Status Status `json:"status"`
	Points int    `json:"points"`
	Max    int    `json:"max"`
}

type Result struct {
	Score  int      `json:"score"`
	Checks []Check  `json:"checks"`
	Issues []string `json:"issues"`
}

// Score computes the result with the given weights.
func Score(in Input, w Weights) Result {
	checks := []Check{
		boolCheck(CheckOperational, in.Operational, w.Operational),
		boolCheck(CheckPhone, in.HasPhone, w.Phone),
		boolCheck(CheckWebsite, in.HasWebsite, w.Website),
		boolCheck(CheckHours, in.HasHours, w.Hours),
		boolCheck(CheckDescription, in.HasDescription, w.Description),
		tierCheck(CheckPhotos, intToF(in.PhotoCount), w.Photos, PhotoPoints),
		tierCheck(CheckRating, in.Rating, w.Rating, RatingPoints),
		tierCheck(CheckReviews, intToF(in.ReviewCount), w.Reviews, ReviewPoints),
		competitorCheck(in.ReviewCount, in.CompetitorAvgReviews, w.Competitors),
	}

	earned, possible := 0, 0
	issues := []string{}
	for _, c := range checks {
		if c.Status == Unknown {
			continue
		}
		earned += c.Points
		possible += c.Max
		if c.Status != Passed {
			issues = append(issues, issueCodes[c.ID])
		}
	}

	score := 0
	if possible > 0 {
		score = int(math.Round(float64(earned) * 100 / float64(possible)))
	}
	return Result{Score: score, Checks: checks, Issues: issues}
}

// PhotoPoints: 0 → 0, 1–4 → 1/3, 5–9 → 2/3, 10 (Places returns at most 10) → full.
func PhotoPoints(n float64, max int) int {
	switch {
	case n >= 10:
		return max
	case n >= 5:
		return max * 2 / 3
	case n >= 1:
		return max / 3
	}
	return 0
}

// RatingPoints: ≥4.5 → full, ≥4.0 → 2/3, ≥3.5 → 1/3, else 0.
func RatingPoints(r float64, max int) int {
	switch {
	case r >= 4.5:
		return max
	case r >= 4.0:
		return max * 2 / 3
	case r >= 3.5:
		return max / 3
	}
	return 0
}

// ReviewPoints: ≥100 → full, ≥50 → 3/4, ≥20 → 1/2, ≥5 → 1/4, else 0.
func ReviewPoints(n float64, max int) int {
	switch {
	case n >= 100:
		return max
	case n >= 50:
		return max * 3 / 4
	case n >= 20:
		return max / 2
	case n >= 5:
		return max / 4
	}
	return 0
}

func boolCheck(id string, v *bool, max int) Check {
	switch {
	case v == nil:
		return Check{ID: id, Status: Unknown, Max: max}
	case *v:
		return Check{ID: id, Status: Passed, Points: max, Max: max}
	default:
		return Check{ID: id, Status: Failed, Max: max}
	}
}

func tierCheck(id string, v *float64, max int, points func(float64, int) int) Check {
	if v == nil {
		return Check{ID: id, Status: Unknown, Max: max}
	}
	p := points(*v, max)
	return Check{ID: id, Status: statusFor(p, max), Points: p, Max: max}
}

func competitorCheck(own *int, avg *float64, max int) Check {
	if own == nil || avg == nil {
		return Check{ID: CheckCompetitors, Status: Unknown, Max: max}
	}
	if float64(*own) >= *avg {
		return Check{ID: CheckCompetitors, Status: Passed, Points: max, Max: max}
	}
	return Check{ID: CheckCompetitors, Status: Failed, Max: max}
}

func statusFor(points, max int) Status {
	switch {
	case points >= max:
		return Passed
	case points > 0:
		return Partial
	}
	return Failed
}

func intToF(v *int) *float64 {
	if v == nil {
		return nil
	}
	f := float64(*v)
	return &f
}
