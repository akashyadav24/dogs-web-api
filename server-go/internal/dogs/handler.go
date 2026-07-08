package dogs

import (
	"net/http"
	"slices"
	"strings"
	"time"
)

// Handler holds the HTTP handlers for the breeds API.
type Handler struct {
	store Store
}

func NewHandler(store Store) *Handler { return &Handler{store: store} }

// Routes registers all API endpoints on the given mux using Go 1.22+
// method-aware routing patterns.
func (h *Handler) Routes(mux *http.ServeMux) {
	mux.HandleFunc("GET /api/health", h.health)
	mux.HandleFunc("GET /api/breeds", h.list)
	mux.HandleFunc("POST /api/breeds", h.create)
	mux.HandleFunc("GET /api/breeds/{name}", h.get)
	mux.HandleFunc("PUT /api/breeds/{name}", h.update)
	mux.HandleFunc("DELETE /api/breeds/{name}", h.remove)
	mux.HandleFunc("POST /api/breeds/{name}/sub-breeds", h.addSubBreed)
	mux.HandleFunc("PUT /api/breeds/{name}/sub-breeds/{sub}", h.renameSubBreed)
	mux.HandleFunc("DELETE /api/breeds/{name}/sub-breeds/{sub}", h.deleteSubBreed)
}

func (h *Handler) health(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{
		"status":    "ok",
		"timestamp": time.Now().UTC().Format(time.RFC3339),
	})
}

// GET /api/breeds?search=
func (h *Handler) list(w http.ResponseWriter, r *http.Request) {
	search := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("search")))
	breeds, err := h.store.List(r.Context(), search)
	if err != nil {
		writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, breeds)
}

// GET /api/breeds/{name}
func (h *Handler) get(w http.ResponseWriter, r *http.Request) {
	name, err := NormaliseName(r.PathValue("name"), "breed name")
	if err != nil {
		writeError(w, err)
		return
	}
	b, err := h.store.Get(r.Context(), name)
	if err != nil {
		writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, b)
}

// POST /api/breeds
func (h *Handler) create(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Name      string   `json:"name"`
		SubBreeds []string `json:"subBreeds"`
	}
	if err := decodeBody(r, &body); err != nil {
		writeError(w, err)
		return
	}
	name, err := NormaliseName(body.Name, "breed name")
	if err != nil {
		writeError(w, err)
		return
	}
	subs, err := NormaliseSubBreeds(body.SubBreeds)
	if err != nil {
		writeError(w, err)
		return
	}
	b := Breed{Name: name, SubBreeds: subs}
	if err := h.store.Create(r.Context(), b); err != nil {
		writeError(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, b)
}

// PUT /api/breeds/{name} — rename and/or replace the sub-breed list.
func (h *Handler) update(w http.ResponseWriter, r *http.Request) {
	current, err := NormaliseName(r.PathValue("name"), "breed name")
	if err != nil {
		writeError(w, err)
		return
	}
	b, err := h.store.Get(r.Context(), current)
	if err != nil {
		writeError(w, err)
		return
	}

	var body struct {
		Name      *string   `json:"name"`
		SubBreeds *[]string `json:"subBreeds"`
	}
	if err := decodeBody(r, &body); err != nil {
		writeError(w, err)
		return
	}

	if body.Name != nil {
		newName, err := NormaliseName(*body.Name, "breed name")
		if err != nil {
			writeError(w, err)
			return
		}
		if newName != current {
			exists, err := h.store.Exists(r.Context(), newName)
			if err != nil {
				writeError(w, err)
				return
			}
			if exists {
				writeError(w, &APIError{Status: 409, Message: "Breed already exists: " + newName})
				return
			}
			b.Name = newName
		}
	}

	if body.SubBreeds != nil {
		subs, err := NormaliseSubBreeds(*body.SubBreeds)
		if err != nil {
			writeError(w, err)
			return
		}
		b.SubBreeds = subs
	}

	if err := h.store.Replace(r.Context(), current, b); err != nil {
		writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, b)
}

// DELETE /api/breeds/{name}
func (h *Handler) remove(w http.ResponseWriter, r *http.Request) {
	name, err := NormaliseName(r.PathValue("name"), "breed name")
	if err != nil {
		writeError(w, err)
		return
	}
	if err := h.store.Delete(r.Context(), name); err != nil {
		writeError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// POST /api/breeds/{name}/sub-breeds
func (h *Handler) addSubBreed(w http.ResponseWriter, r *http.Request) {
	name, err := NormaliseName(r.PathValue("name"), "breed name")
	if err != nil {
		writeError(w, err)
		return
	}
	var body struct {
		SubBreed string `json:"subBreed"`
	}
	if err := decodeBody(r, &body); err != nil {
		writeError(w, err)
		return
	}
	sub, err := NormaliseName(body.SubBreed, "sub-breed")
	if err != nil {
		writeError(w, err)
		return
	}

	b, err := h.store.Get(r.Context(), name)
	if err != nil {
		writeError(w, err)
		return
	}
	if slices.Contains(b.SubBreeds, sub) {
		writeError(w, &APIError{Status: 409, Message: "Sub-breed already exists: " + sub})
		return
	}
	b.SubBreeds = append(b.SubBreeds, sub)
	slices.Sort(b.SubBreeds)
	if err := h.store.Replace(r.Context(), name, b); err != nil {
		writeError(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, b)
}

// PUT /api/breeds/{name}/sub-breeds/{sub}
func (h *Handler) renameSubBreed(w http.ResponseWriter, r *http.Request) {
	name, err := NormaliseName(r.PathValue("name"), "breed name")
	if err != nil {
		writeError(w, err)
		return
	}
	oldSub, err := NormaliseName(r.PathValue("sub"), "sub-breed")
	if err != nil {
		writeError(w, err)
		return
	}
	var body struct {
		SubBreed string `json:"subBreed"`
	}
	if err := decodeBody(r, &body); err != nil {
		writeError(w, err)
		return
	}
	newSub, err := NormaliseName(body.SubBreed, "sub-breed")
	if err != nil {
		writeError(w, err)
		return
	}

	b, err := h.store.Get(r.Context(), name)
	if err != nil {
		writeError(w, err)
		return
	}
	idx := slices.Index(b.SubBreeds, oldSub)
	if idx == -1 {
		writeError(w, &APIError{Status: 404, Message: "Sub-breed not found: " + oldSub})
		return
	}
	if oldSub != newSub && slices.Contains(b.SubBreeds, newSub) {
		writeError(w, &APIError{Status: 409, Message: "Sub-breed already exists: " + newSub})
		return
	}
	b.SubBreeds[idx] = newSub
	slices.Sort(b.SubBreeds)
	if err := h.store.Replace(r.Context(), name, b); err != nil {
		writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, b)
}

// DELETE /api/breeds/{name}/sub-breeds/{sub}
func (h *Handler) deleteSubBreed(w http.ResponseWriter, r *http.Request) {
	name, err := NormaliseName(r.PathValue("name"), "breed name")
	if err != nil {
		writeError(w, err)
		return
	}
	sub, err := NormaliseName(r.PathValue("sub"), "sub-breed")
	if err != nil {
		writeError(w, err)
		return
	}

	b, err := h.store.Get(r.Context(), name)
	if err != nil {
		writeError(w, err)
		return
	}
	idx := slices.Index(b.SubBreeds, sub)
	if idx == -1 {
		writeError(w, &APIError{Status: 404, Message: "Sub-breed not found: " + sub})
		return
	}
	b.SubBreeds = slices.Delete(b.SubBreeds, idx, idx+1)
	if err := h.store.Replace(r.Context(), name, b); err != nil {
		writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, b)
}
