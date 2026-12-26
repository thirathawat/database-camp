package learner

import (
	"bytes"
	"context"
	"errors"
	"strings"
	"sync"
	"testing"
	"time"

	"golang.org/x/crypto/bcrypt"
)

var startTime = time.Date(2026, 12, 26, 3, 0, 0, 0, time.UTC)

// clock is a time that a test moves.
type clock struct{ time time.Time }

func (c *clock) now() time.Time { return c.time }

type accountsFixture struct {
	accounts *Accounts
	learners *memoryLearners
	sessions *memorySessions
	tries    *memorySignInTries
	clock    *clock
}

func newAccountsFixture() accountsFixture {
	f := accountsFixture{learners: newMemoryLearners(), sessions: newMemorySessions(), tries: newMemorySignInTries(), clock: &clock{startTime}}
	f.accounts = newAccounts(f.learners, f.sessions, f.tries, f.clock.now, bcrypt.MinCost)
	return f
}

func mint() Registration {
	return Registration{Name: "Mint", Email: "mint@example.com", Password: "correct horse"}
}

func (f accountsFixture) register(t *testing.T) SignedIn {
	t.Helper()
	signedIn, err := f.accounts.Register(context.Background(), mint())
	if err != nil {
		t.Fatalf("Register: %v", err)
	}
	return signedIn
}

func TestRegisterStoresALearner(t *testing.T) {
	f := newAccountsFixture()

	got, err := f.accounts.Register(context.Background(), Registration{Name: "  Mint ", Email: " Mint@Example.COM ", Password: "correct horse"})
	if err != nil {
		t.Fatalf("Register: %v", err)
	}

	stored := f.learners.learners[got.Learner.ID]
	if stored.Name != "Mint" || stored.Email != "mint@example.com" || stored.Role != RoleLearner || stored.Points != 0 || !stored.CreatedAt.Equal(startTime) {
		t.Errorf("stored learner = %+v, want Mint, mint@example.com, a learner without points created at %v", stored, startTime)
	}
	if err := bcrypt.CompareHashAndPassword(stored.PasswordHash, []byte("correct horse")); err != nil {
		t.Errorf("stored hash does not match the password: %v", err)
	}
	if got.Learner.ID == "" || got.Learner.Email != "mint@example.com" {
		t.Errorf("returned learner = %+v, want an ID and mint@example.com", got.Learner)
	}
	if want := startTime.Add(7 * 24 * time.Hour); !got.ExpiresAt.Equal(want) {
		t.Errorf("expiry = %v, want %v", got.ExpiresAt, want)
	}
	if len(f.sessions.sessions) != 1 {
		t.Fatalf("sessions = %v, want one", f.sessions.sessions)
	}
	for hash, session := range f.sessions.sessions {
		// SHA-256 in hexadecimal has 64 digits.
		if len(hash) != 64 || hash == got.Token || session.LearnerID != got.Learner.ID || !session.ExpiresAt.Equal(got.ExpiresAt) {
			t.Errorf("session %q = %+v, want a hash of token %q for learner %q until %v", hash, session, got.Token, got.Learner.ID, got.ExpiresAt)
		}
	}
}

func TestRegisterChecksTheAccount(t *testing.T) {
	tests := []struct {
		name   string
		change func(*Registration)
		want   error
	}{
		{"one letter name", func(r *Registration) { r.Name = "ก" }, nil},
		{"name of 40 runes", func(r *Registration) { r.Name = strings.Repeat("ก", 40) }, nil},
		{"name of 41 runes", func(r *Registration) { r.Name = strings.Repeat("ก", 41) }, ErrNameInvalid},
		{"name of spaces", func(r *Registration) { r.Name = "   " }, ErrNameInvalid},
		{"address without an at sign", func(r *Registration) { r.Email = "mint.example.com" }, ErrEmailInvalid},
		{"address with a name", func(r *Registration) { r.Email = "Mint <mint@example.com>" }, ErrEmailInvalid},
		{"address in angle brackets", func(r *Registration) { r.Email = "<mint@example.com>" }, ErrEmailInvalid},
		{"empty address", func(r *Registration) { r.Email = "" }, ErrEmailInvalid},
		{"password of 7 characters in 21 bytes", func(r *Registration) { r.Password = strings.Repeat("ก", 7) }, ErrPasswordInvalid},
		{"password of 8 characters", func(r *Registration) { r.Password = "12345678" }, nil},
		{"password of 72 bytes", func(r *Registration) { r.Password = strings.Repeat("a", 72) }, nil},
		{"password of 73 bytes", func(r *Registration) { r.Password = strings.Repeat("a", 73) }, ErrPasswordInvalid},
		{"password of 25 characters in 75 bytes", func(r *Registration) { r.Password = strings.Repeat("ก", 25) }, ErrPasswordInvalid},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newAccountsFixture()
			registration := mint()
			test.change(&registration)

			_, err := f.accounts.Register(context.Background(), registration)

			if !errors.Is(err, test.want) {
				t.Errorf("Register error = %v, want %v", err, test.want)
			}
			if test.want != nil && len(f.learners.learners) != 0 {
				t.Errorf("learners = %v, want none", f.learners.learners)
			}
		})
	}
}

func TestRegisterRefusesATakenAddress(t *testing.T) {
	f := newAccountsFixture()
	f.register(t)
	again := mint()
	again.Email = "MINT@example.com"

	_, err := f.accounts.Register(context.Background(), again)

	if !errors.Is(err, ErrEmailTaken) {
		t.Errorf("Register error = %v, want %v", err, ErrEmailTaken)
	}
	if len(f.sessions.sessions) != 1 {
		t.Errorf("sessions = %v, want only the first", f.sessions.sessions)
	}
}

func TestSignIn(t *testing.T) {
	tests := []struct {
		name        string
		credentials Credentials
		want        error
	}{
		{"right password", Credentials{Email: "mint@example.com", Password: "correct horse"}, nil},
		{"address written differently", Credentials{Email: " MINT@example.com ", Password: "correct horse"}, nil},
		{"wrong password", Credentials{Email: "mint@example.com", Password: "correct house"}, ErrCredentialsWrong},
		{"unknown address", Credentials{Email: "fah@example.com", Password: "correct horse"}, ErrCredentialsWrong},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newAccountsFixture()
			registered := f.register(t)

			got, err := f.accounts.SignIn(context.Background(), test.credentials)

			if !errors.Is(err, test.want) {
				t.Fatalf("SignIn error = %v, want %v", err, test.want)
			}
			if test.want != nil {
				if len(f.sessions.sessions) != 1 {
					t.Errorf("sessions = %v, want only the first", f.sessions.sessions)
				}
				return
			}
			if got.Learner.ID != registered.Learner.ID || got.Token == registered.Token || !got.ExpiresAt.Equal(startTime.Add(sessionLifetime)) || len(f.sessions.sessions) != 2 {
				t.Errorf("SignIn = %+v with sessions %v, want a second session of learner %q until %v", got, f.sessions.sessions, registered.Learner.ID, startTime.Add(sessionLifetime))
			}
		})
	}
}

// bcrypt reads 72 bytes of a password, so what follows them must not count.
func TestSignInRefusesALongerPassword(t *testing.T) {
	f := newAccountsFixture()
	registration := mint()
	registration.Password = strings.Repeat("a", 72)
	if _, err := f.accounts.Register(context.Background(), registration); err != nil {
		t.Fatalf("Register: %v", err)
	}

	_, err := f.accounts.SignIn(context.Background(), Credentials{Email: registration.Email, Password: registration.Password + "a"})

	if !errors.Is(err, ErrCredentialsWrong) {
		t.Errorf("SignIn error = %v, want %v", err, ErrCredentialsWrong)
	}
}

// An unknown address must cost as much work as a wrong password, so that the
// time of an answer does not tell which addresses have an account.
func TestUnknownAddressCostsTheSameWork(t *testing.T) {
	f := newAccountsFixture()
	accounts := NewAccounts(f.learners, f.sessions, f.tries, f.clock.now)
	signedIn, err := accounts.Register(context.Background(), mint())
	if err != nil {
		t.Fatalf("Register: %v", err)
	}

	for name, hash := range map[string][]byte{"learner": signedIn.Learner.PasswordHash, "unknown address": accounts.decoyHash} {
		if cost, err := bcrypt.Cost(hash); err != nil || cost != bcrypt.DefaultCost {
			t.Errorf("cost of the hash for a %s = %d, %v, want %d", name, cost, err, bcrypt.DefaultCost)
		}
	}
}

// The hashes cost the same, so signing in is only as slow when the password is
// compared at all.
func TestUnknownAddressStillComparesThePassword(t *testing.T) {
	f := newAccountsFixture()
	accounts := NewAccounts(f.learners, f.sessions, f.tries, f.clock.now)
	if _, err := accounts.Register(context.Background(), mint()); err != nil {
		t.Fatalf("Register: %v", err)
	}
	timeSignIn := func(email string) time.Duration {
		start := time.Now()
		if _, err := accounts.SignIn(context.Background(), Credentials{Email: email, Password: "wrong password"}); !errors.Is(err, ErrCredentialsWrong) {
			t.Fatalf("SignIn error = %v, want %v", err, ErrCredentialsWrong)
		}
		return time.Since(start)
	}

	known, unknown := timeSignIn(mint().Email), timeSignIn("nobody@example.com")

	if unknown < known/4 {
		t.Errorf("an unknown address took %v and a wrong password %v, want about the same", unknown, known)
	}
}

// signIn tries once and returns only why it was refused.
func (f accountsFixture) signIn(credentials Credentials) error {
	_, err := f.accounts.SignIn(context.Background(), credentials)
	return err
}

// failToSignIn sends a wrong password count times.
func (f accountsFixture) failToSignIn(t *testing.T, email string, count int) {
	t.Helper()
	for range count {
		if err := f.signIn(Credentials{Email: email, Password: "wrong password"}); !errors.Is(err, ErrCredentialsWrong) {
			t.Fatalf("SignIn error = %v, want %v", err, ErrCredentialsWrong)
		}
	}
}

func TestSignInLimitsTheTriesOfAnAddress(t *testing.T) {
	right := Credentials{Email: mint().Email, Password: mint().Password}
	tests := []struct {
		name  string
		tried string
		// failures happen at startTime, the next try comes after.
		failures    int
		after       time.Duration
		credentials Credentials
		want        error
	}{
		{"right password on the tenth try", mint().Email, 9, 0, right, nil},
		{"right password after ten failures", mint().Email, 10, 0, right, ErrTooManySignIns},
		{"just before 15 minutes are over", mint().Email, 10, 15*time.Minute - time.Millisecond, right, ErrTooManySignIns},
		{"once 15 minutes are over", mint().Email, 10, 15 * time.Minute, right, nil},
		{"address written differently", " MINT@Example.com ", 10, 0, right, ErrTooManySignIns},
		{"another address", "fah@example.com", 10, 0, right, nil},
		{"address without an account, tenth try", "fah@example.com", 9, 0, Credentials{Email: "fah@example.com", Password: "guess"}, ErrCredentialsWrong},
		{"address without an account, eleventh try", "fah@example.com", 10, 0, Credentials{Email: "fah@example.com", Password: "guess"}, ErrTooManySignIns},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newAccountsFixture()
			f.register(t)
			f.failToSignIn(t, test.tried, test.failures)
			f.clock.time = startTime.Add(test.after)

			if err := f.signIn(test.credentials); !errors.Is(err, test.want) {
				t.Errorf("SignIn error = %v, want %v", err, test.want)
			}
		})
	}
}

func TestRefusedSignInsDoNotMakeTheWindowLonger(t *testing.T) {
	f := newAccountsFixture()
	f.register(t)
	f.failToSignIn(t, mint().Email, 10)
	f.clock.time = startTime.Add(14 * time.Minute)
	refused := f.signIn(Credentials{Email: mint().Email, Password: "wrong password"})
	f.clock.time = startTime.Add(15 * time.Minute)

	err := f.signIn(Credentials{Email: mint().Email, Password: mint().Password})

	if !errors.Is(refused, ErrTooManySignIns) || err != nil {
		t.Errorf("SignIn errors = %v then %v, want %v then none", refused, err, ErrTooManySignIns)
	}
}

func TestRightPasswordClearsTheTries(t *testing.T) {
	f := newAccountsFixture()
	f.register(t)
	f.failToSignIn(t, mint().Email, 9)

	err := f.signIn(Credentials{Email: mint().Email, Password: mint().Password})

	if err != nil || len(f.tries.windows) != 0 {
		t.Errorf("SignIn error = %v with windows %v, want none of either", err, f.tries.windows)
	}
}

// The count of an address without an account must not say whose it is.
func TestSignInTriesAreKeptByAHashOfTheAddress(t *testing.T) {
	f := newAccountsFixture()

	f.failToSignIn(t, " Mint@Example.com ", 1)

	// SHA-256 of "mint@example.com".
	const want = "fe8b64231648cae1f0232a8664095c76033dfd472a88a97a06a843876c7034bd"
	if _, ok := f.tries.windows[want]; !ok || len(f.tries.windows) != 1 {
		t.Errorf("windows = %v, want one kept by %s", f.tries.windows, want)
	}
}

// Every try is counted before its password is compared, so that tries at the
// same moment cannot pass the limit.
func TestSignInsAtTheSameMomentCannotPassTheLimit(t *testing.T) {
	f := newAccountsFixture()
	f.register(t)
	errs := make([]error, 30)

	var group sync.WaitGroup
	for i := range errs {
		group.Go(func() { errs[i] = f.signIn(Credentials{Email: mint().Email, Password: "wrong password"}) })
	}
	group.Wait()

	compared := 0
	for _, err := range errs {
		switch {
		case errors.Is(err, ErrCredentialsWrong):
			compared++
		case !errors.Is(err, ErrTooManySignIns):
			t.Errorf("SignIn error = %v, want %v or %v", err, ErrCredentialsWrong, ErrTooManySignIns)
		}
	}
	if compared != 10 {
		t.Errorf("%d passwords were compared, want 10", compared)
	}
}

// A refused try costs no bcrypt work, so that the limit also protects the load.
// Without the account there is no password to compare.
func TestRefusedSignInReadsNoAccount(t *testing.T) {
	f := newAccountsFixture()
	f.register(t)
	f.failToSignIn(t, mint().Email, 10)
	f.learners.fails["find by email"] = true

	err := f.signIn(Credentials{Email: mint().Email, Password: mint().Password})

	if !errors.Is(err, ErrTooManySignIns) {
		t.Errorf("SignIn error = %v, want %v", err, ErrTooManySignIns)
	}
}

func TestSignOut(t *testing.T) {
	f := newAccountsFixture()
	signedIn := f.register(t)

	for range 2 {
		if err := f.accounts.SignOut(context.Background(), signedIn.Token); err != nil {
			t.Fatalf("SignOut: %v", err)
		}
	}

	if len(f.sessions.sessions) != 0 {
		t.Errorf("sessions = %v, want none", f.sessions.sessions)
	}
}

func TestAuthenticate(t *testing.T) {
	const day = 24 * time.Hour
	tests := []struct {
		name        string
		after       time.Duration
		wantRenewed bool
		want        error
	}{
		{"at once", 0, false, nil},
		{"an hour after the renewal", time.Hour, false, nil},
		{"more than an hour after the renewal", time.Hour + time.Second, true, nil},
		{"just before it ends", 7*day - time.Second, true, nil},
		{"when it ends", 7 * day, false, ErrSignedOut},
		{"after it ended", 8 * day, false, ErrSignedOut},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newAccountsFixture()
			signedIn := f.register(t)
			f.clock.time = startTime.Add(test.after)

			learner, renewedUntil, err := f.accounts.Authenticate(context.Background(), signedIn.Token)

			if !errors.Is(err, test.want) {
				t.Fatalf("Authenticate error = %v, want %v", err, test.want)
			}
			if test.want == nil && learner.ID != signedIn.Learner.ID {
				t.Errorf("learner = %+v, want %s", learner, signedIn.Learner.ID)
			}
			var wantRenewedUntil time.Time
			wantStored := startTime.Add(7 * day)
			if test.wantRenewed {
				wantRenewedUntil = f.clock.time.Add(7 * day)
				wantStored = wantRenewedUntil
			}
			if !renewedUntil.Equal(wantRenewedUntil) {
				t.Errorf("renewed until %v, want %v", renewedUntil, wantRenewedUntil)
			}
			if stored := f.sessions.sessions[hexSHA256(signedIn.Token)].ExpiresAt; !stored.Equal(wantStored) {
				t.Errorf("stored expiry = %v, want %v", stored, wantStored)
			}
		})
	}
}

func TestAuthenticateWithoutASession(t *testing.T) {
	f := newAccountsFixture()
	signedIn := f.register(t)

	_, _, err := f.accounts.Authenticate(context.Background(), "another token")
	if !errors.Is(err, ErrSignedOut) {
		t.Errorf("unknown token: error = %v, want %v", err, ErrSignedOut)
	}

	delete(f.learners.learners, signedIn.Learner.ID)
	_, _, err = f.accounts.Authenticate(context.Background(), signedIn.Token)
	if !errors.Is(err, ErrSignedOut) {
		t.Errorf("session of a removed account: error = %v, want %v", err, ErrSignedOut)
	}
}

func TestRename(t *testing.T) {
	f := newAccountsFixture()
	registered := f.register(t).Learner

	got, err := f.accounts.Rename(context.Background(), registered, " Ton ")
	if err != nil {
		t.Fatalf("Rename: %v", err)
	}
	_, refused := f.accounts.Rename(context.Background(), got, " ")

	if got.Name != "Ton" || got.ID != registered.ID || f.learners.learners[registered.ID].Name != "Ton" {
		t.Errorf("Rename = %+v, stored %+v, want both named Ton", got, f.learners.learners[registered.ID])
	}
	if !errors.Is(refused, ErrNameInvalid) {
		t.Errorf("Rename to an empty name: error = %v, want %v", refused, ErrNameInvalid)
	}
}

func TestAppointAdmin(t *testing.T) {
	f := newAccountsFixture()
	registered := f.register(t).Learner

	err := f.accounts.AppointAdmin(context.Background(), " Mint@Example.com ")
	if err != nil {
		t.Fatalf("AppointAdmin: %v", err)
	}
	unknown := f.accounts.AppointAdmin(context.Background(), "fah@example.com")

	if role := f.learners.learners[registered.ID].Role; role != RoleAdmin {
		t.Errorf("role = %v, want %v", role, RoleAdmin)
	}
	if !errors.Is(unknown, ErrNotFound) {
		t.Errorf("AppointAdmin of an unknown address: error = %v, want %v", unknown, ErrNotFound)
	}
}

func (f accountsFixture) issuePasswordReset(t *testing.T) string {
	t.Helper()
	token, err := f.accounts.IssuePasswordReset(context.Background(), mint().Email)
	if err != nil {
		t.Fatalf("IssuePasswordReset: %v", err)
	}
	return token
}

func TestIssuePasswordReset(t *testing.T) {
	f := newAccountsFixture()
	registered := f.register(t).Learner

	token, err := f.accounts.IssuePasswordReset(context.Background(), " Mint@Example.com ")
	if err != nil {
		t.Fatalf("IssuePasswordReset: %v", err)
	}

	// SHA-256 in hexadecimal has 64 digits, and rand.Text has 26 characters.
	reset := f.learners.resets[registered.ID]
	if len(token) != 26 || len(reset.TokenHash) != 64 || reset.TokenHash != hexSHA256(token) || !reset.ExpiresAt.Equal(startTime.Add(time.Hour)) {
		t.Errorf("reset = %+v for token %q, want the hash of the token until %v", reset, token, startTime.Add(time.Hour))
	}
}

func TestIssuePasswordResetForAnUnknownAddress(t *testing.T) {
	f := newAccountsFixture()
	f.register(t)

	token, err := f.accounts.IssuePasswordReset(context.Background(), "fah@example.com")

	if !errors.Is(err, ErrNotFound) || token != "" || len(f.learners.resets) != 0 {
		t.Errorf("IssuePasswordReset = %q, %v with resets %v, want %v and no token or reset", token, err, f.learners.resets, ErrNotFound)
	}
}

func (f accountsFixture) resetPassword(token, password string) (SignedIn, error) {
	return f.accounts.ResetPassword(context.Background(), ChosenPassword{Token: token, Password: password})
}

func TestResetPasswordSignsIn(t *testing.T) {
	f := newAccountsFixture()
	registered := f.register(t).Learner
	token := f.issuePasswordReset(t)

	got, err := f.resetPassword(token, "battery staple")
	if err != nil {
		t.Fatalf("ResetPassword: %v", err)
	}

	if got.Learner.ID != registered.ID || !got.ExpiresAt.Equal(startTime.Add(sessionLifetime)) {
		t.Errorf("ResetPassword = %+v, want a session of learner %q until %v", got, registered.ID, startTime.Add(sessionLifetime))
	}
	if learner, _, err := f.accounts.Authenticate(context.Background(), got.Token); err != nil || learner.ID != registered.ID {
		t.Errorf("Authenticate = %+v, %v, want learner %q", learner, err, registered.ID)
	}
	if err := f.signIn(Credentials{Email: mint().Email, Password: mint().Password}); !errors.Is(err, ErrCredentialsWrong) {
		t.Errorf("SignIn with the old password: error = %v, want %v", err, ErrCredentialsWrong)
	}
	if err := f.signIn(Credentials{Email: mint().Email, Password: "battery staple"}); err != nil {
		t.Errorf("SignIn with the new password: %v", err)
	}
}

func TestResetPasswordChecksThePasswordBeforeTheLink(t *testing.T) {
	tests := []struct {
		name     string
		password string
		want     error
	}{
		{"7 characters", strings.Repeat("ก", 7), ErrPasswordInvalid},
		{"8 characters", "12345678", nil},
		{"72 bytes", strings.Repeat("a", 72), nil},
		{"73 bytes", strings.Repeat("a", 73), ErrPasswordInvalid},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newAccountsFixture()
			f.register(t)
			token := f.issuePasswordReset(t)

			_, err := f.resetPassword(token, test.password)
			if !errors.Is(err, test.want) {
				t.Fatalf("ResetPassword error = %v, want %v", err, test.want)
			}

			if test.want != nil {
				if _, err := f.resetPassword(token, "battery staple"); err != nil {
					t.Errorf("ResetPassword after a refused password: %v", err)
				}
			}
		})
	}
}

func TestResetPasswordRefusesALinkThatDoesNotWork(t *testing.T) {
	tests := []struct {
		name string
		// token issues links and returns the one to try.
		token func(t *testing.T, f accountsFixture) string
		want  error
	}{
		{"unknown", func(t *testing.T, f accountsFixture) string {
			f.issuePasswordReset(t)
			return "another token"
		}, ErrResetLinkInvalid},
		{"empty, with no link issued", func(*testing.T, accountsFixture) string { return "" }, ErrResetLinkInvalid},
		{"used", func(t *testing.T, f accountsFixture) string {
			token := f.issuePasswordReset(t)
			if _, err := f.resetPassword(token, "first choice"); err != nil {
				t.Fatalf("ResetPassword: %v", err)
			}
			return token
		}, ErrResetLinkInvalid},
		{"replaced", func(t *testing.T, f accountsFixture) string {
			token := f.issuePasswordReset(t)
			f.issuePasswordReset(t)
			return token
		}, ErrResetLinkInvalid},
		{"expired", func(t *testing.T, f accountsFixture) string {
			token := f.issuePasswordReset(t)
			f.clock.time = startTime.Add(time.Hour)
			return token
		}, ErrResetLinkInvalid},
		{"about to expire", func(t *testing.T, f accountsFixture) string {
			token := f.issuePasswordReset(t)
			f.clock.time = startTime.Add(time.Hour - time.Millisecond)
			return token
		}, nil},
		{"the one that replaced another", func(t *testing.T, f accountsFixture) string {
			f.issuePasswordReset(t)
			return f.issuePasswordReset(t)
		}, nil},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newAccountsFixture()
			registered := f.register(t).Learner
			token := test.token(t, f)
			before := f.learners.learners[registered.ID].PasswordHash
			sessions := len(f.sessions.sessions)

			_, err := f.resetPassword(token, "battery staple")

			if !errors.Is(err, test.want) {
				t.Fatalf("ResetPassword error = %v, want %v", err, test.want)
			}
			after := f.learners.learners[registered.ID].PasswordHash
			if test.want != nil && (!bytes.Equal(after, before) || len(f.sessions.sessions) != sessions) {
				t.Errorf("after a refused link the hash is %q with %d sessions, want %q with %d", after, len(f.sessions.sessions), before, sessions)
			}
		})
	}
}

func TestResetPasswordAtTheSameMoment(t *testing.T) {
	f := newAccountsFixture()
	f.register(t)
	token := f.issuePasswordReset(t)
	errs := make([]error, 8)

	var group sync.WaitGroup
	for i := range errs {
		group.Go(func() { _, errs[i] = f.resetPassword(token, "battery staple") })
	}
	group.Wait()

	succeeded := 0
	for _, err := range errs {
		switch {
		case err == nil:
			succeeded++
		case !errors.Is(err, ErrResetLinkInvalid):
			t.Errorf("ResetPassword error = %v, want %v", err, ErrResetLinkInvalid)
		}
	}
	if succeeded != 1 {
		t.Errorf("%d resets succeeded, want 1", succeeded)
	}
}

func TestResetPasswordEndsOlderSessions(t *testing.T) {
	f := newAccountsFixture()
	laptop := f.register(t)
	phone, err := f.accounts.SignIn(context.Background(), Credentials{Email: mint().Email, Password: mint().Password})
	if err != nil {
		t.Fatalf("SignIn: %v", err)
	}
	other := mint()
	other.Email = "fah@example.com"
	another, err := f.accounts.Register(context.Background(), other)
	if err != nil {
		t.Fatalf("Register: %v", err)
	}
	// The session of the phone is due to be renewed.
	f.clock.time = startTime.Add(2 * time.Hour)

	if _, err := f.resetPassword(f.issuePasswordReset(t), "battery staple"); err != nil {
		t.Fatalf("ResetPassword: %v", err)
	}

	for name, token := range map[string]string{"laptop": laptop.Token, "phone": phone.Token} {
		if _, renewedUntil, err := f.accounts.Authenticate(context.Background(), token); !errors.Is(err, ErrSignedOut) || !renewedUntil.IsZero() {
			t.Errorf("Authenticate(%s) = renewed until %v, %v, want %v without a renewal", name, renewedUntil, err, ErrSignedOut)
		}
	}
	if _, _, err := f.accounts.Authenticate(context.Background(), another.Token); err != nil {
		t.Errorf("Authenticate of another learner: %v", err)
	}
	later, err := f.accounts.SignIn(context.Background(), Credentials{Email: mint().Email, Password: "battery staple"})
	if err != nil {
		t.Fatalf("SignIn: %v", err)
	}
	if _, _, err := f.accounts.Authenticate(context.Background(), later.Token); err != nil {
		t.Errorf("Authenticate of a sign-in after the reset: %v", err)
	}
}

// The sign-in reads the account before the reset and saves its session after it.
func TestSignInWhileThePasswordIsResetLeavesNoSession(t *testing.T) {
	f := newAccountsFixture()
	f.register(t)
	token := f.issuePasswordReset(t)
	f.learners.afterFindByEmail = func() {
		if _, err := f.resetPassword(token, "battery staple"); err != nil {
			t.Errorf("ResetPassword: %v", err)
		}
	}

	signedIn, err := f.accounts.SignIn(context.Background(), Credentials{Email: mint().Email, Password: mint().Password})
	if err != nil {
		t.Fatalf("SignIn: %v", err)
	}

	if _, _, err := f.accounts.Authenticate(context.Background(), signedIn.Token); !errors.Is(err, ErrSignedOut) {
		t.Errorf("Authenticate error = %v, want %v", err, ErrSignedOut)
	}
}

func TestResetPasswordClearsTheTries(t *testing.T) {
	f := newAccountsFixture()
	f.register(t)
	f.failToSignIn(t, mint().Email, 10)
	f.failToSignIn(t, "fah@example.com", 1)

	if _, err := f.resetPassword(f.issuePasswordReset(t), "battery staple"); err != nil {
		t.Fatalf("ResetPassword: %v", err)
	}
	err := f.signIn(Credentials{Email: mint().Email, Password: "battery staple"})

	if _, ok := f.tries.windows[hexSHA256("fah@example.com")]; err != nil || !ok {
		t.Errorf("SignIn error = %v with windows %v, want none and the tries of the other address", err, f.tries.windows)
	}
}

// The password is changed before the later steps, so their failure must leave
// the new password usable.
func TestSignInAfterAResetThatFailedLate(t *testing.T) {
	for name, fails := range map[string]func(accountsFixture) (faults, string){
		"clearing the tries": func(f accountsFixture) (faults, string) { return f.tries.fails, "delete" },
		"saving the session": func(f accountsFixture) (faults, string) { return f.sessions.fails, "create" },
	} {
		t.Run(name, func(t *testing.T) {
			f := newAccountsFixture()
			f.register(t)
			token := f.issuePasswordReset(t)
			store, operation := fails(f)
			store[operation] = true
			if _, err := f.resetPassword(token, "battery staple"); !errors.Is(err, errStorage) {
				t.Fatalf("ResetPassword error = %v, want %v", err, errStorage)
			}
			store[operation] = false

			if err := f.signIn(Credentials{Email: mint().Email, Password: "battery staple"}); err != nil {
				t.Errorf("SignIn with the new password: %v", err)
			}
		})
	}
}

func TestAccountsPassOnStorageFailures(t *testing.T) {
	ctx := context.Background()
	register := func(f accountsFixture, _ SignedIn) error {
		registration := mint()
		registration.Email = "fah@example.com"
		_, err := f.accounts.Register(ctx, registration)
		return err
	}
	signIn := func(f accountsFixture, _ SignedIn) error {
		_, err := f.accounts.SignIn(ctx, Credentials{Email: mint().Email, Password: mint().Password})
		return err
	}
	authenticate := func(f accountsFixture, signedIn SignedIn) error {
		f.clock.time = startTime.Add(2 * time.Hour)
		_, _, err := f.accounts.Authenticate(ctx, signedIn.Token)
		return err
	}
	rename := func(f accountsFixture, signedIn SignedIn) error {
		_, err := f.accounts.Rename(ctx, signedIn.Learner, "Ton")
		return err
	}
	issueReset := func(f accountsFixture, _ SignedIn) error {
		_, err := f.accounts.IssuePasswordReset(ctx, mint().Email)
		return err
	}
	resetPassword := func(f accountsFixture, _ SignedIn) error {
		token, err := f.accounts.IssuePasswordReset(ctx, mint().Email)
		if err != nil {
			return err
		}
		_, err = f.resetPassword(token, "battery staple")
		return err
	}
	tests := []struct {
		name string
		fail func(accountsFixture)
		act  func(accountsFixture, SignedIn) error
	}{
		{"reset password, account", func(f accountsFixture) { f.learners.fails["reset password"] = true }, resetPassword},
		{"reset password, clearing the tries", func(f accountsFixture) { f.tries.fails["delete"] = true }, resetPassword},
		{"reset password, session", func(f accountsFixture) { f.sessions.fails["create"] = true }, resetPassword},
		{"issue a password reset", func(f accountsFixture) { f.learners.fails["set password reset"] = true }, issueReset},
		{"register, account", func(f accountsFixture) { f.learners.fails["create"] = true }, register},
		{"register, session", func(f accountsFixture) { f.sessions.fails["create"] = true }, register},
		{"sign in, tries", func(f accountsFixture) { f.tries.fails["add"] = true }, signIn},
		{"sign in, clearing the tries", func(f accountsFixture) { f.tries.fails["delete"] = true }, signIn},
		{"sign in, account", func(f accountsFixture) { f.learners.fails["find by email"] = true }, signIn},
		{"sign in, session", func(f accountsFixture) { f.sessions.fails["create"] = true }, signIn},
		{"authenticate, session", func(f accountsFixture) { f.sessions.fails["find"] = true }, authenticate},
		{"authenticate, account", func(f accountsFixture) { f.learners.fails["find"] = true }, authenticate},
		{"authenticate, renewal", func(f accountsFixture) { f.sessions.fails["renew"] = true }, authenticate},
		{"rename", func(f accountsFixture) { f.learners.fails["rename"] = true }, rename},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newAccountsFixture()
			signedIn := f.register(t)
			test.fail(f)

			if err := test.act(f, signedIn); !errors.Is(err, errStorage) {
				t.Errorf("error = %v, want %v", err, errStorage)
			}
		})
	}
}
