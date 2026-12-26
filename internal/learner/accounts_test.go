package learner

import (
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
	tests := []struct {
		name string
		fail func(accountsFixture)
		act  func(accountsFixture, SignedIn) error
	}{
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
