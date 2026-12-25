package learner

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"net/mail"
	"strings"
	"time"
	"unicode/utf8"

	"golang.org/x/crypto/bcrypt"
)

// Errors of an account.
var (
	// ErrNameInvalid tells that a name is empty or too long.
	ErrNameInvalid = errors.New("name is empty or too long")
	// ErrEmailInvalid tells that an address has no valid form.
	ErrEmailInvalid = errors.New("email address is not valid")
	// ErrPasswordInvalid tells that a password is too short or too long.
	ErrPasswordInvalid = errors.New("password is too short or too long")
	// ErrEmailTaken tells that another account has the address.
	ErrEmailTaken = errors.New("email address is taken")
	// ErrCredentialsWrong tells that no account has this address and password.
	ErrCredentialsWrong = errors.New("address or password is wrong")
	// ErrSignedOut tells that there is no session, or that it ended.
	ErrSignedOut = errors.New("signed out")
)

const (
	maxNameCharacters     = 40
	minPasswordCharacters = 8
	// maxPasswordBytes is as much of a password as bcrypt reads.
	maxPasswordBytes = 72
	// A session ends sessionLifetime after its last renewal and is renewed when
	// it is used more than renewalInterval after that.
	sessionLifetime = 7 * 24 * time.Hour
	renewalInterval = time.Hour
)

// AccountStore keeps the accounts of learners.
type AccountStore interface {
	// Create adds learner. It adds nothing and returns ErrEmailTaken when an
	// account has the address, also when both are created at the same moment.
	Create(ctx context.Context, learner Learner) error
	// FindByEmail returns ErrNotFound when no account has the address, which is
	// in lower case.
	FindByEmail(ctx context.Context, email string) (Learner, error)
	// Find returns ErrNotFound when there is no account with id.
	Find(ctx context.Context, id string) (Learner, error)
	// Rename changes the name of the account and nothing else.
	Rename(ctx context.Context, id, name string) error
	// AppointAdmin makes the account with the address an admin, or returns
	// ErrNotFound.
	AppointAdmin(ctx context.Context, email string) error
}

// SessionStore keeps the sessions of signed-in learners.
type SessionStore interface {
	// Create adds session.
	Create(ctx context.Context, session Session) error
	// Find returns ErrNotFound when there is no session with the hash. It may
	// return one that has expired.
	Find(ctx context.Context, tokenHash string) (Session, error)
	// Renew moves the expiry of the session. It does not bring back a session
	// that was deleted meanwhile.
	Renew(ctx context.Context, tokenHash string, expiresAt time.Time) error
	// Delete removes the session if there is one.
	Delete(ctx context.Context, tokenHash string) error
}

// Session is a signed-in browser as storage keeps it.
type Session struct {
	// TokenHash is the SHA-256 hash of the token in hexadecimal. The token is
	// not stored.
	TokenHash string
	LearnerID string
	ExpiresAt time.Time
}

// SignedIn is a learner with a new session.
type SignedIn struct {
	Learner Learner
	// Token proves the session and is only known to the one who signed in.
	Token     string
	ExpiresAt time.Time
}

// Registration is what a person fills in to get an account.
type Registration struct {
	Name     string
	Email    string
	Password string
}

// Credentials is what a person fills in to sign in.
type Credentials struct {
	Email    string
	Password string
}

// Accounts registers learners and keeps their sessions.
type Accounts struct {
	learners AccountStore
	sessions SessionStore
	now      func() time.Time
	cost     int
	// decoyHash is compared with the password for an unknown address.
	decoyHash []byte
}

// NewAccounts returns the accounts that are kept in learners and sessions.
func NewAccounts(learners AccountStore, sessions SessionStore, now func() time.Time) *Accounts {
	return newAccounts(learners, sessions, now, bcrypt.DefaultCost)
}

// newAccounts lets tests hash passwords at a low cost.
func newAccounts(learners AccountStore, sessions SessionStore, now func() time.Time, cost int) *Accounts {
	// Hashing fails only for a cost or a password that is too high or long.
	decoyHash, _ := bcrypt.GenerateFromPassword([]byte("password of no account"), cost)
	return &Accounts{learners: learners, sessions: sessions, now: now, cost: cost, decoyHash: decoyHash}
}

// Register creates an account and signs in to it. It returns ErrNameInvalid,
// ErrEmailInvalid, ErrPasswordInvalid or ErrEmailTaken.
func (a *Accounts) Register(ctx context.Context, registration Registration) (SignedIn, error) {
	name, err := checkedName(registration.Name)
	if err != nil {
		return SignedIn{}, err
	}
	email := normalizedEmail(registration.Email)
	if address, err := mail.ParseAddress(email); err != nil || address.Address != email {
		return SignedIn{}, ErrEmailInvalid
	}
	if utf8.RuneCountInString(registration.Password) < minPasswordCharacters || len(registration.Password) > maxPasswordBytes {
		return SignedIn{}, ErrPasswordInvalid
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(registration.Password), a.cost)
	if err != nil {
		return SignedIn{}, err
	}
	learner := Learner{ID: rand.Text(), Name: name, Email: email, PasswordHash: hash, Role: RoleLearner, CreatedAt: a.now()}
	if err := a.learners.Create(ctx, learner); err != nil {
		return SignedIn{}, err
	}
	return a.startSession(ctx, learner)
}

// SignIn starts a session. It returns ErrCredentialsWrong for an unknown address
// and for a wrong password alike, after the same work.
func (a *Accounts) SignIn(ctx context.Context, credentials Credentials) (SignedIn, error) {
	learner, err := a.learners.FindByEmail(ctx, normalizedEmail(credentials.Email))
	isKnown := err == nil
	if err != nil && !errors.Is(err, ErrNotFound) {
		return SignedIn{}, err
	}
	hash := a.decoyHash
	if isKnown {
		hash = learner.PasswordHash
	}
	err = bcrypt.CompareHashAndPassword(hash, []byte(credentials.Password))
	if !isKnown || err != nil || len(credentials.Password) > maxPasswordBytes {
		return SignedIn{}, ErrCredentialsWrong
	}
	return a.startSession(ctx, learner)
}

// Authenticate returns the learner who signed in with token, or ErrSignedOut.
// When it renews the session, renewedUntil is its new expiry, which the holder
// of the token has to learn; otherwise renewedUntil is zero.
func (a *Accounts) Authenticate(ctx context.Context, token string) (learner Learner, renewedUntil time.Time, err error) {
	tokenHash := hashToken(token)
	session, err := a.sessions.Find(ctx, tokenHash)
	if err != nil {
		return Learner{}, time.Time{}, signedOutIfMissing(err)
	}
	now := a.now()
	if !now.Before(session.ExpiresAt) {
		return Learner{}, time.Time{}, ErrSignedOut
	}
	learner, err = a.learners.Find(ctx, session.LearnerID)
	if err != nil {
		return Learner{}, time.Time{}, signedOutIfMissing(err)
	}
	if lastRenewal := session.ExpiresAt.Add(-sessionLifetime); now.Sub(lastRenewal) > renewalInterval {
		renewedUntil = now.Add(sessionLifetime)
		if err := a.sessions.Renew(ctx, tokenHash, renewedUntil); err != nil {
			return Learner{}, time.Time{}, err
		}
	}
	return learner, renewedUntil, nil
}

// SignOut ends the session of token, if there is one.
func (a *Accounts) SignOut(ctx context.Context, token string) error {
	return a.sessions.Delete(ctx, hashToken(token))
}

// Rename changes the name of learner and returns the new account. It returns
// ErrNameInvalid.
func (a *Accounts) Rename(ctx context.Context, learner Learner, name string) (Learner, error) {
	name, err := checkedName(name)
	if err != nil {
		return Learner{}, err
	}
	if err := a.learners.Rename(ctx, learner.ID, name); err != nil {
		return Learner{}, err
	}
	learner.Name = name
	return learner, nil
}

// AppointAdmin makes the account with email an admin, or returns ErrNotFound.
// It is for someone with access to the server.
func (a *Accounts) AppointAdmin(ctx context.Context, email string) error {
	return a.learners.AppointAdmin(ctx, normalizedEmail(email))
}

func (a *Accounts) startSession(ctx context.Context, learner Learner) (SignedIn, error) {
	signedIn := SignedIn{Learner: learner, Token: rand.Text(), ExpiresAt: a.now().Add(sessionLifetime)}
	session := Session{TokenHash: hashToken(signedIn.Token), LearnerID: learner.ID, ExpiresAt: signedIn.ExpiresAt}
	if err := a.sessions.Create(ctx, session); err != nil {
		return SignedIn{}, err
	}
	return signedIn, nil
}

// signedOutIfMissing replaces ErrNotFound with ErrSignedOut.
func signedOutIfMissing(err error) error {
	if errors.Is(err, ErrNotFound) {
		return ErrSignedOut
	}
	return err
}

// checkedName returns name without the spaces around it.
func checkedName(name string) (string, error) {
	name = strings.TrimSpace(name)
	if name == "" || utf8.RuneCountInString(name) > maxNameCharacters {
		return "", ErrNameInvalid
	}
	return name, nil
}

func normalizedEmail(email string) string {
	return strings.ToLower(strings.TrimSpace(email))
}

func hashToken(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}
