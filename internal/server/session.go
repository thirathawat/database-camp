package server

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/thirathawat/database-camp/internal/learner"
)

// errAdminOnly tells that a learner asked for something that is for admins.
var errAdminOnly = errors.New("only admins can do this")

const sessionCookieName = "session"

// accounts registers learners and keeps their sessions, as learner.Accounts
// does.
type accounts interface {
	Register(ctx context.Context, registration learner.Registration) (learner.SignedIn, error)
	SignIn(ctx context.Context, credentials learner.Credentials) (learner.SignedIn, error)
	ResetPassword(ctx context.Context, chosenPassword learner.ChosenPassword) (learner.SignedIn, error)
	SignOut(ctx context.Context, token string) error
	Authenticate(ctx context.Context, token string) (viewer learner.Learner, renewedUntil time.Time, err error)
	Rename(ctx context.Context, viewer learner.Learner, name string) (learner.Learner, error)
}

// sessions finds out who sent a request by its cookie.
type sessions struct {
	accounts   accounts
	allowsHTTP bool
}

type accountJSON struct {
	ID     string       `json:"id"`
	Name   string       `json:"name"`
	Email  string       `json:"email"`
	Role   learner.Role `json:"role"`
	Points int          `json:"points"`
}

func newAccountJSON(account learner.Learner) accountJSON {
	return accountJSON{
		ID:     account.ID,
		Name:   account.Name,
		Email:  account.Email,
		Role:   account.Role,
		Points: account.Points,
	}
}

type registerRequest struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type signInRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type passwordResetRequest struct {
	Token    string `json:"token"`
	Password string `json:"password"`
}

type renameRequest struct {
	Name string `json:"name"`
}

// addRoutes adds the routes of the own account and its session.
func (s sessions) addRoutes(mux *http.ServeMux) {
	mux.Handle("POST /api/accounts", handlerFunc(func(w http.ResponseWriter, r *http.Request) error {
		body, err := readBody[registerRequest](w, r)
		if err != nil {
			return err
		}
		signedIn, err := s.accounts.Register(r.Context(), learner.Registration(body))
		return s.writeSignedIn(w, http.StatusCreated, signedIn, err)
	}))
	mux.Handle("POST /api/session", handlerFunc(func(w http.ResponseWriter, r *http.Request) error {
		body, err := readBody[signInRequest](w, r)
		if err != nil {
			return err
		}
		signedIn, err := s.accounts.SignIn(r.Context(), learner.Credentials(body))
		return s.writeSignedIn(w, http.StatusOK, signedIn, err)
	}))
	mux.Handle("DELETE /api/session", handlerFunc(s.end))
	mux.Handle("POST /api/password-resets", handlerFunc(func(w http.ResponseWriter, r *http.Request) error {
		body, err := readBody[passwordResetRequest](w, r)
		if err != nil {
			return err
		}
		signedIn, err := s.accounts.ResetPassword(r.Context(), learner.ChosenPassword(body))
		return s.writeSignedIn(w, http.StatusOK, signedIn, err)
	}))
	mux.Handle("GET /api/me", s.requireLearner(func(w http.ResponseWriter, _ *http.Request, viewer learner.Learner) error {
		return writeJSON(w, http.StatusOK, newAccountJSON(viewer))
	}))
	mux.Handle("PATCH /api/me", s.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		body, err := readBody[renameRequest](w, r)
		if err != nil {
			return err
		}
		renamed, err := s.accounts.Rename(r.Context(), viewer, body.Name)
		if err != nil {
			return err
		}
		return writeJSON(w, http.StatusOK, newAccountJSON(renamed))
	}))
}

// requireLearner lets answer handle only requests with a session.
func (s sessions) requireLearner(answer learnerFunc) http.Handler {
	return handlerFunc(func(w http.ResponseWriter, r *http.Request) error {
		cookie, err := r.Cookie(sessionCookieName)
		if err != nil {
			return learner.ErrSignedOut
		}
		viewer, renewedUntil, err := s.accounts.Authenticate(r.Context(), cookie.Value)
		if err != nil {
			return err
		}
		if !renewedUntil.IsZero() {
			s.setCookie(w, cookie.Value, renewedUntil)
		}
		return answer(w, r, viewer)
	})
}

// requireAdmin lets handler answer only requests of admins.
func (s sessions) requireAdmin(handler http.Handler) http.Handler {
	return s.requireLearner(func(w http.ResponseWriter, r *http.Request, viewer learner.Learner) error {
		if viewer.Role != learner.RoleAdmin {
			return errAdminOnly
		}
		handler.ServeHTTP(w, r)
		return nil
	})
}

// writeSignedIn writes the account that signed in and sets its cookie, or returns
// err.
func (s sessions) writeSignedIn(w http.ResponseWriter, status int, signedIn learner.SignedIn, err error) error {
	if err != nil {
		return err
	}
	s.setCookie(w, signedIn.Token, signedIn.ExpiresAt)
	return writeJSON(w, status, newAccountJSON(signedIn.Learner))
}

// end signs out. It succeeds without a session too.
func (s sessions) end(w http.ResponseWriter, r *http.Request) error {
	if cookie, err := r.Cookie(sessionCookieName); err == nil {
		if err := s.accounts.SignOut(r.Context(), cookie.Value); err != nil {
			return err
		}
	}
	// A time in the past makes the browser remove the cookie.
	s.setCookie(w, "", time.Unix(1, 0))
	w.WriteHeader(http.StatusNoContent)
	return nil
}

func (s sessions) setCookie(w http.ResponseWriter, token string, expiresAt time.Time) {
	http.SetCookie(w, &http.Cookie{
		Name:     sessionCookieName,
		Value:    token,
		Path:     "/",
		Expires:  expiresAt,
		HttpOnly: true,
		Secure:   !s.allowsHTTP,
		SameSite: http.SameSiteLaxMode,
	})
}
