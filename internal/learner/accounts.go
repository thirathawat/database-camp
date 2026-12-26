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
	// ErrTooManySignIns tells that an address was tried too often to be tried
	// now.
	ErrTooManySignIns = errors.New("too many tries to sign in to the address")
	// ErrResetLinkInvalid tells that a link to reset a password was not issued,
	// was used or replaced, or has expired.
	ErrResetLinkInvalid = errors.New("link to reset the password does not work")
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
	// An address can be tried maxSignInTries times within signInWindow, which
	// starts at the first try. A right password starts it over.
	maxSignInTries = 10
	signInWindow   = 15 * time.Minute
	// A link that resets a password works for passwordResetLifetime.
	passwordResetLifetime = time.Hour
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
	// SetPasswordReset replaces the password reset of the account with the
	// address, or returns ErrNotFound.
	SetPasswordReset(ctx context.Context, email string, reset PasswordReset) error
	// ResetPassword takes the password hash of change, adds one to the password
	// version, removes the reset and returns the new account, all in one step, so
	// that competing calls cannot both use a reset. It returns ErrNotFound when
	// no account has a reset with the token that expires after change.At.
	ResetPassword(ctx context.Context, change PasswordChange) (Learner, error)
}

// PasswordReset is a link that resets a password, as storage keeps it with the
// account until it is used or replaced.
type PasswordReset struct {
	// TokenHash is the SHA-256 hash of the token in hexadecimal. The token is
	// not stored.
	TokenHash string
	ExpiresAt time.Time
}

// PasswordChange is the use of a password reset.
type PasswordChange struct {
	// TokenHash is the SHA-256 hash of the token in hexadecimal.
	TokenHash    string
	PasswordHash []byte
	At           time.Time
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

// SignInTryStore counts the tries to sign in to each address.
type SignInTryStore interface {
	// Add counts try and returns how many tries the window of its address holds
	// with it, in one step, so that competing calls get different counts. A
	// window that is over is replaced by one that starts with try.
	Add(ctx context.Context, try SignInTry) (count int, err error)
	// Delete forgets the tries of the address, if there are any.
	Delete(ctx context.Context, addressHash string) error
}

// SignInTry is one try to sign in.
type SignInTry struct {
	// AddressHash is the SHA-256 hash of the address in hexadecimal, so that no
	// address is stored of a person without an account.
	AddressHash string
	At          time.Time
	// Window is how long tries are counted from the first one.
	Window time.Duration
}

// Session is a signed-in browser as storage keeps it.
type Session struct {
	// TokenHash is the SHA-256 hash of the token in hexadecimal. The token is
	// not stored.
	TokenHash string
	LearnerID string
	ExpiresAt time.Time
	// PasswordVersion is the one of the learner whose password was checked to
	// start the session.
	PasswordVersion int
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

// ChosenPassword is what a person fills in to reset a password.
type ChosenPassword struct {
	// Token is the one of the link that was issued for the account.
	Token    string
	Password string
}

// Accounts registers learners and keeps their sessions.
type Accounts struct {
	learners AccountStore
	sessions SessionStore
	tries    SignInTryStore
	now      func() time.Time
	cost     int
	// decoyHash is compared with the password for an unknown address.
	decoyHash []byte
}

// NewAccounts returns the accounts that are kept in learners and sessions, with
// the tries to sign in to them in tries.
func NewAccounts(learners AccountStore, sessions SessionStore, tries SignInTryStore, now func() time.Time) *Accounts {
	return newAccounts(learners, sessions, tries, now, bcrypt.DefaultCost)
}

// newAccounts lets tests hash passwords at a low cost.
func newAccounts(learners AccountStore, sessions SessionStore, tries SignInTryStore, now func() time.Time, cost int) *Accounts {
	// Hashing fails only for a cost or a password that is too high or long.
	decoyHash, _ := bcrypt.GenerateFromPassword([]byte("password of no account"), cost)
	return &Accounts{
		learners:  learners,
		sessions:  sessions,
		tries:     tries,
		now:       now,
		cost:      cost,
		decoyHash: decoyHash,
	}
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
	hash, err := a.hashPassword(registration.Password)
	if err != nil {
		return SignedIn{}, err
	}
	learner := Learner{
		ID:           rand.Text(),
		Name:         name,
		Email:        email,
		PasswordHash: hash,
		Role:         RoleLearner,
		CreatedAt:    a.now(),
	}
	if err := a.learners.Create(ctx, learner); err != nil {
		return SignedIn{}, err
	}
	return a.startSession(ctx, learner)
}

// SignIn starts a session. It returns ErrCredentialsWrong for an unknown address
// and for a wrong password alike, after the same work, and ErrTooManySignIns for
// either once the address was tried too often.
func (a *Accounts) SignIn(ctx context.Context, credentials Credentials) (SignedIn, error) {
	email := normalizedEmail(credentials.Email)
	addressHash := hexSHA256(email)
	// The try is counted before the password is compared, so that tries at the
	// same moment cannot pass the limit.
	count, err := a.tries.Add(ctx, SignInTry{
		AddressHash: addressHash,
		At:          a.now(),
		Window:      signInWindow,
	})
	if err != nil {
		return SignedIn{}, err
	}
	if count > maxSignInTries {
		return SignedIn{}, ErrTooManySignIns
	}
	learner, err := a.learners.FindByEmail(ctx, email)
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
	if err := a.tries.Delete(ctx, addressHash); err != nil {
		return SignedIn{}, err
	}
	return a.startSession(ctx, learner)
}

// Authenticate returns the learner who signed in with token, or ErrSignedOut.
// When it renews the session, renewedUntil is its new expiry, which the holder
// of the token has to learn; otherwise renewedUntil is zero.
func (a *Accounts) Authenticate(ctx context.Context, token string) (learner Learner, renewedUntil time.Time, err error) {
	tokenHash := hexSHA256(token)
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
	if session.PasswordVersion != learner.PasswordVersion {
		return Learner{}, time.Time{}, ErrSignedOut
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
	return a.sessions.Delete(ctx, hexSHA256(token))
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

// IssuePasswordReset returns the token of a new link that resets the password of
// the account with email, and ends the link issued before. It returns
// ErrNotFound. It is for someone with access to the server.
func (a *Accounts) IssuePasswordReset(ctx context.Context, email string) (token string, err error) {
	token = rand.Text()
	reset := PasswordReset{
		TokenHash: hexSHA256(token),
		ExpiresAt: a.now().Add(passwordResetLifetime),
	}
	if err := a.learners.SetPasswordReset(ctx, normalizedEmail(email), reset); err != nil {
		return "", err
	}
	return token, nil
}

// ResetPassword sets the password with the token of a reset link, forgets the
// failed tries to sign in to the address and signs in. It returns
// ErrPasswordInvalid, which leaves the link usable, or ErrResetLinkInvalid.
func (a *Accounts) ResetPassword(ctx context.Context, chosenPassword ChosenPassword) (SignedIn, error) {
	hash, err := a.hashPassword(chosenPassword.Password)
	if err != nil {
		return SignedIn{}, err
	}
	learner, err := a.learners.ResetPassword(ctx, PasswordChange{
		TokenHash:    hexSHA256(chosenPassword.Token),
		PasswordHash: hash,
		At:           a.now(),
	})
	if errors.Is(err, ErrNotFound) {
		return SignedIn{}, ErrResetLinkInvalid
	}
	if err != nil {
		return SignedIn{}, err
	}
	if err := a.tries.Delete(ctx, hexSHA256(learner.Email)); err != nil {
		return SignedIn{}, err
	}
	return a.startSession(ctx, learner)
}

func (a *Accounts) startSession(ctx context.Context, learner Learner) (SignedIn, error) {
	signedIn := SignedIn{
		Learner:   learner,
		Token:     rand.Text(),
		ExpiresAt: a.now().Add(sessionLifetime),
	}
	session := Session{
		TokenHash:       hexSHA256(signedIn.Token),
		LearnerID:       learner.ID,
		ExpiresAt:       signedIn.ExpiresAt,
		PasswordVersion: learner.PasswordVersion,
	}
	if err := a.sessions.Create(ctx, session); err != nil {
		return SignedIn{}, err
	}
	return signedIn, nil
}

// hashPassword returns ErrPasswordInvalid when password is too short or too
// long.
func (a *Accounts) hashPassword(password string) ([]byte, error) {
	if utf8.RuneCountInString(password) < minPasswordCharacters || len(password) > maxPasswordBytes {
		return nil, ErrPasswordInvalid
	}
	return bcrypt.GenerateFromPassword([]byte(password), a.cost)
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

func hexSHA256(text string) string {
	sum := sha256.Sum256([]byte(text))
	return hex.EncodeToString(sum[:])
}
