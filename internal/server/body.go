package server

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net/http"
)

// maxBodyBytes is the size of the largest body a request can have.
const maxBodyBytes = 1 << 20

// errBadRequest tells that the body or the query of a request cannot be read.
var errBadRequest = errors.New("request cannot be read")

// readBody reads the body of a request, which has to be one JSON value without
// fields that T lacks.
func readBody[T any](w http.ResponseWriter, r *http.Request) (T, error) {
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxBodyBytes))
	if err != nil {
		var none T
		return none, fmt.Errorf("%w: %w", errBadRequest, err)
	}
	return decodeBody[T](data)
}

func decodeBody[T any](data []byte) (T, error) {
	var body T
	if err := decodeStrict(data, &body); err != nil {
		return body, fmt.Errorf("%w: %w", errBadRequest, err)
	}
	return body, nil
}

func decodeStrict(data []byte, target any) error {
	decoder := json.NewDecoder(bytes.NewReader(data))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(target); err != nil {
		return err
	}
	if _, err := decoder.Token(); !errors.Is(err, io.EOF) {
		return errors.New("more than one JSON value")
	}
	return nil
}

func writeJSON(w http.ResponseWriter, status int, body any) error {
	data, err := json.Marshal(body)
	if err != nil {
		return fmt.Errorf("encode the response: %w", err)
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	if _, err := w.Write(data); err != nil {
		slog.Debug("write response", "error", err)
	}
	return nil
}
