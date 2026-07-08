package dogs

import (
	"regexp"
	"strings"
	"time"
)

// Breed mirrors one entry of dogs.json:
//
//	{ "bulldog": ["boston", "french"] }  ->  { Name: "bulldog", SubBreeds: [...] }
//
// Names are stored lowercase + trimmed so that "Pug" and "pug" are the same breed.
// CreatedAt/UpdatedAt are surfaced so the UI can show a "Last Updated" value.
type Breed struct {
	Name      string    `bson:"name" json:"name"`
	SubBreeds []string  `bson:"subBreeds" json:"subBreeds"`
	CreatedAt time.Time `bson:"createdAt" json:"createdAt"`
	UpdatedAt time.Time `bson:"updatedAt" json:"updatedAt"`
}

var nameRe = regexp.MustCompile(`^[a-z][a-z \-]*$`)

// NormaliseName lowercases/trims and validates a breed or sub-breed name.
// Returns an *APIError with status 400 on invalid input.
func NormaliseName(value, label string) (string, error) {
	v := strings.ToLower(strings.TrimSpace(value))
	switch {
	case v == "":
		return "", &APIError{Status: 400, Message: label + " must not be empty"}
	case len(v) > 50:
		return "", &APIError{Status: 400, Message: label + " must be 50 characters or fewer"}
	case !nameRe.MatchString(v):
		return "", &APIError{Status: 400, Message: label + " may only contain letters, spaces and hyphens"}
	}
	return v, nil
}

// NormaliseSubBreeds cleans and de-duplicates a list of sub-breed names.
// Always returns a non-nil slice so JSON serialises as [] rather than null.
func NormaliseSubBreeds(values []string) ([]string, error) {
	out := []string{}
	seen := map[string]bool{}
	for _, s := range values {
		n, err := NormaliseName(s, "sub-breed")
		if err != nil {
			return nil, err
		}
		if !seen[n] {
			seen[n] = true
			out = append(out, n)
		}
	}
	return out, nil
}
