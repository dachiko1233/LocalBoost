package audit

import "github.com/rankinglocal/backend/internal/google"

// InputFromPlace turns Places data into scoring input.
//
// "Could not check" rules:
//
//   - rating is unknown when the place has no reviews (a rating of nothing isn't low);
//
//   - business status is unknown when Google didn't return one;
//
//   - the competitor comparison is unknown without competitors with review counts.
//
//   - photos are unknown when Google returns no photo data (it omits the field for every place
//     when photo data isn't available, so absence is not proof of zero photos).
//
// Missing phone/website/hours/description are real gaps (we always request those fields),
// so they count as failed.
func InputFromPlace(p google.Place, competitors []google.Place) Input {
	in := Input{
		HasPhone:       ptr(p.Phone != ""),
		HasWebsite:     ptr(p.Website != ""),
		HasHours:       ptr(p.HasHours),
		HasDescription: ptr(p.Description != ""),
		PhotoCount:     p.PhotoCount,
	}
	if p.BusinessStatus != "" {
		in.Operational = ptr(p.BusinessStatus == "OPERATIONAL")
	}

	reviews := 0
	if p.UserRatingCount != nil {
		reviews = *p.UserRatingCount
	}
	in.ReviewCount = &reviews
	if reviews > 0 && p.Rating != nil {
		in.Rating = p.Rating
	}

	if avg, ok := averageReviews(competitors); ok {
		in.CompetitorAvgReviews = &avg
	}
	return in
}

func averageReviews(ps []google.Place) (float64, bool) {
	sum, n := 0, 0
	for _, p := range ps {
		if p.UserRatingCount != nil {
			sum += *p.UserRatingCount
			n++
		}
	}
	if n == 0 {
		return 0, false
	}
	return float64(sum) / float64(n), true
}

func ptr[T any](v T) *T { return &v }
