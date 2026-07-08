package dogs

import (
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
)

// APIError is an operational error carrying an HTTP status code, so handlers and
// stores can signal e.g. 404/409 and have it rendered consistently.
type APIError struct {
	Status  int
	Message string
}

func (e *APIError) Error() string { return e.Message }

// writeJSON writes v as a JSON response with the given status code.
func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if v != nil {
		_ = json.NewEncoder(w).Encode(v)
	}
}

// writeError renders any error as { "error": { "message": ... } }, matching the
// Node backend's envelope. Non-APIErrors become a generic 500.
func writeError(w http.ResponseWriter, err error) {
	status := http.StatusInternalServerError
	message := "Internal server error"

	var apiErr *APIError
	if errors.As(err, &apiErr) {
		status = apiErr.Status
		message = apiErr.Message
	} else {
		log.Printf("server error: %v", err)
	}

	writeJSON(w, status, map[string]any{"error": map[string]string{"message": message}})
}

// decodeBody decodes a JSON request body into v. An empty body is not an error.
func decodeBody(r *http.Request, v any) error {
	if r.Body == nil {
		return nil
	}
	if err := json.NewDecoder(r.Body).Decode(v); err != nil && !errors.Is(err, io.EOF) {
		return &APIError{Status: 400, Message: "invalid JSON body"}
	}
	return nil
}
