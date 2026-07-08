package dogs

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
)

// memStore is an in-memory Store used to test the HTTP handlers without MongoDB.
type memStore struct {
	breeds map[string]Breed
}

func newMemStore(seed ...Breed) *memStore {
	m := &memStore{breeds: map[string]Breed{}}
	for _, b := range seed {
		if b.SubBreeds == nil {
			b.SubBreeds = []string{}
		}
		m.breeds[b.Name] = b
	}
	return m
}

func (m *memStore) List(_ context.Context, search string) ([]Breed, error) {
	out := []Breed{}
	for _, b := range m.breeds {
		if search == "" || strings.Contains(b.Name, search) || slices.ContainsFunc(b.SubBreeds, func(s string) bool {
			return strings.Contains(s, search)
		}) {
			out = append(out, b)
		}
	}
	slices.SortFunc(out, func(a, b Breed) int { return strings.Compare(a.Name, b.Name) })
	return out, nil
}

func (m *memStore) Get(_ context.Context, name string) (Breed, error) {
	b, ok := m.breeds[name]
	if !ok {
		return Breed{}, &APIError{Status: 404, Message: "Breed not found: " + name}
	}
	return b, nil
}

func (m *memStore) Exists(_ context.Context, name string) (bool, error) {
	_, ok := m.breeds[name]
	return ok, nil
}

func (m *memStore) Create(_ context.Context, b Breed) error {
	if _, ok := m.breeds[b.Name]; ok {
		return &APIError{Status: 409, Message: "Breed already exists: " + b.Name}
	}
	m.breeds[b.Name] = b
	return nil
}

func (m *memStore) Replace(_ context.Context, oldName string, b Breed) error {
	if _, ok := m.breeds[oldName]; !ok {
		return &APIError{Status: 404, Message: "Breed not found: " + oldName}
	}
	if b.Name != oldName {
		if _, ok := m.breeds[b.Name]; ok {
			return &APIError{Status: 409, Message: "Breed already exists: " + b.Name}
		}
		delete(m.breeds, oldName)
	}
	m.breeds[b.Name] = b
	return nil
}

func (m *memStore) Delete(_ context.Context, name string) error {
	if _, ok := m.breeds[name]; !ok {
		return &APIError{Status: 404, Message: "Breed not found: " + name}
	}
	delete(m.breeds, name)
	return nil
}

func (m *memStore) Count(_ context.Context) (int64, error) { return int64(len(m.breeds)), nil }

func (m *memStore) SeedMany(_ context.Context, breeds []Breed) error {
	for _, b := range breeds {
		m.breeds[b.Name] = b
	}
	return nil
}

// ---- test helpers ----

func testRouter() (http.Handler, *memStore) {
	store := newMemStore(
		Breed{Name: "bulldog", SubBreeds: []string{"boston", "french"}},
		Breed{Name: "pug", SubBreeds: []string{}},
		Breed{Name: "boxer", SubBreeds: []string{}},
	)
	mux := http.NewServeMux()
	NewHandler(store).Routes(mux)
	return mux, store
}

func do(t *testing.T, h http.Handler, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	var reader *strings.Reader
	if body != "" {
		reader = strings.NewReader(body)
	} else {
		reader = strings.NewReader("")
	}
	req := httptest.NewRequest(method, path, reader)
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func decodeBreed(t *testing.T, rec *httptest.ResponseRecorder) Breed {
	t.Helper()
	var b Breed
	if err := json.Unmarshal(rec.Body.Bytes(), &b); err != nil {
		t.Fatalf("decode breed: %v (body=%s)", err, rec.Body.String())
	}
	return b
}

// ---- tests ----

func TestListReturnsSortedBreeds(t *testing.T) {
	h, _ := testRouter()
	rec := do(t, h, "GET", "/api/breeds", "")
	if rec.Code != 200 {
		t.Fatalf("want 200, got %d", rec.Code)
	}
	var breeds []Breed
	_ = json.Unmarshal(rec.Body.Bytes(), &breeds)
	names := make([]string, len(breeds))
	for i, b := range breeds {
		names[i] = b.Name
	}
	if !slices.IsSorted(names) {
		t.Fatalf("breeds not sorted: %v", names)
	}
}

func TestSearchFiltersBySubBreed(t *testing.T) {
	h, _ := testRouter()
	rec := do(t, h, "GET", "/api/breeds?search=boston", "")
	var breeds []Breed
	_ = json.Unmarshal(rec.Body.Bytes(), &breeds)
	if len(breeds) != 1 || breeds[0].Name != "bulldog" {
		t.Fatalf("want only bulldog, got %v", breeds)
	}
}

func TestGetBreed(t *testing.T) {
	h, _ := testRouter()
	if rec := do(t, h, "GET", "/api/breeds/pug", ""); rec.Code != 200 {
		t.Fatalf("want 200, got %d", rec.Code)
	}
	if rec := do(t, h, "GET", "/api/breeds/notabreed", ""); rec.Code != 404 {
		t.Fatalf("want 404, got %d", rec.Code)
	}
}

func TestCreateBreed(t *testing.T) {
	h, _ := testRouter()
	rec := do(t, h, "POST", "/api/breeds", `{"name":"Testdog","subBreeds":["Alpha"]}`)
	if rec.Code != 201 {
		t.Fatalf("want 201, got %d (%s)", rec.Code, rec.Body.String())
	}
	b := decodeBreed(t, rec)
	if b.Name != "testdog" || !slices.Equal(b.SubBreeds, []string{"alpha"}) {
		t.Fatalf("unexpected breed: %+v", b)
	}
}

func TestCreateDuplicateReturns409(t *testing.T) {
	h, _ := testRouter()
	if rec := do(t, h, "POST", "/api/breeds", `{"name":"pug"}`); rec.Code != 409 {
		t.Fatalf("want 409, got %d", rec.Code)
	}
}

func TestCreateInvalidNameReturns400(t *testing.T) {
	h, _ := testRouter()
	for _, name := range []string{"   ", "dog123", "d0g!"} {
		rec := do(t, h, "POST", "/api/breeds", `{"name":"`+name+`"}`)
		if rec.Code != 400 {
			t.Fatalf("name %q: want 400, got %d", name, rec.Code)
		}
	}
}

func TestRenameBreed(t *testing.T) {
	h, _ := testRouter()
	rec := do(t, h, "PUT", "/api/breeds/pug", `{"name":"pugly"}`)
	if rec.Code != 200 {
		t.Fatalf("want 200, got %d", rec.Code)
	}
	if decodeBreed(t, rec).Name != "pugly" {
		t.Fatal("rename did not take effect")
	}
	if rec := do(t, h, "GET", "/api/breeds/pug", ""); rec.Code != 404 {
		t.Fatalf("old name should be gone, got %d", rec.Code)
	}
}

func TestRenameOntoExistingReturns409(t *testing.T) {
	h, _ := testRouter()
	if rec := do(t, h, "PUT", "/api/breeds/pug", `{"name":"boxer"}`); rec.Code != 409 {
		t.Fatalf("want 409, got %d", rec.Code)
	}
}

func TestDeleteBreedStaysGone(t *testing.T) {
	h, _ := testRouter()
	if rec := do(t, h, "DELETE", "/api/breeds/pug", ""); rec.Code != 204 {
		t.Fatalf("want 204, got %d", rec.Code)
	}
	if rec := do(t, h, "GET", "/api/breeds/pug", ""); rec.Code != 404 {
		t.Fatalf("deleted breed should 404, got %d", rec.Code)
	}
}

func TestSubBreedLifecycle(t *testing.T) {
	h, _ := testRouter()

	// add
	rec := do(t, h, "POST", "/api/breeds/pug/sub-breeds", `{"subBreed":"mini"}`)
	if rec.Code != 201 || !slices.Contains(decodeBreed(t, rec).SubBreeds, "mini") {
		t.Fatalf("add sub-breed failed: %d %s", rec.Code, rec.Body.String())
	}
	// duplicate
	if rec := do(t, h, "POST", "/api/breeds/bulldog/sub-breeds", `{"subBreed":"boston"}`); rec.Code != 409 {
		t.Fatalf("dup sub-breed want 409, got %d", rec.Code)
	}
	// rename
	rec = do(t, h, "PUT", "/api/breeds/bulldog/sub-breeds/boston", `{"subBreed":"bostonian"}`)
	if rec.Code != 200 || slices.Contains(decodeBreed(t, rec).SubBreeds, "boston") {
		t.Fatalf("rename sub-breed failed: %d %s", rec.Code, rec.Body.String())
	}
	// delete
	rec = do(t, h, "DELETE", "/api/breeds/bulldog/sub-breeds/french", "")
	if rec.Code != 200 || slices.Contains(decodeBreed(t, rec).SubBreeds, "french") {
		t.Fatalf("delete sub-breed failed: %d %s", rec.Code, rec.Body.String())
	}
	// missing
	if rec := do(t, h, "DELETE", "/api/breeds/bulldog/sub-breeds/nope", ""); rec.Code != 404 {
		t.Fatalf("missing sub-breed want 404, got %d", rec.Code)
	}
}
