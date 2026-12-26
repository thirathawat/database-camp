package mongodb

import (
	"cmp"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"reflect"
	"slices"
	"testing"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"

	"github.com/thirathawat/database-camp/internal/learner"
)

func mint() learner.Learner {
	return learner.Learner{
		ID:                   "mint",
		Name:                 "มิ้นท์",
		Email:                "mint@example.com",
		PasswordHash:         []byte("hash"),
		PasswordVersion:      2,
		Role:                 learner.RoleLearner,
		Points:               30,
		CompletedActivityIDs: []string{"one"},
		OpenedHints:          []learner.HintKey{{ActivityID: "one", HintID: "h1"}},
		LastLessonID:         "hotel",
		CreatedAt:            time.Date(2026, 12, 1, 3, 0, 0, 0, time.UTC),
	}
}

func storeWithMint(t *testing.T) LearnerStore {
	t.Helper()
	store := openTestDatabase(t).Learners()
	if err := store.Create(t.Context(), mint()); err != nil {
		t.Fatalf("Create() returned error: %v", err)
	}
	return store
}

func checkLearner(t *testing.T, store LearnerStore, want learner.Learner) {
	t.Helper()
	if got, err := store.Find(t.Context(), want.ID); err != nil || !reflect.DeepEqual(got, want) {
		t.Errorf("Find() = %+v, %v, want %+v", got, err, want)
	}
}

func TestLearnerStoreKeepsAccounts(t *testing.T) {
	t.Parallel()
	store := storeWithMint(t)
	checkLearner(t, store, mint())
	if got, err := store.FindByEmail(t.Context(), "mint@example.com"); err != nil || !reflect.DeepEqual(got, mint()) {
		t.Errorf("FindByEmail() = %+v, %v, want %+v", got, err, mint())
	}
	if _, err := store.Find(t.Context(), "ton"); !errors.Is(err, learner.ErrNotFound) {
		t.Errorf("Find() of nobody returned %v, want %v", err, learner.ErrNotFound)
	}
	if _, err := store.FindByEmail(t.Context(), "ton@example.com"); !errors.Is(err, learner.ErrNotFound) {
		t.Errorf("FindByEmail() of nobody returned %v, want %v", err, learner.ErrNotFound)
	}
}

func TestLearnerStoreChangesOneThing(t *testing.T) {
	t.Parallel()
	store := storeWithMint(t)
	want := mint()

	want.Name = "Mint J"
	if err := store.Rename(t.Context(), "mint", "Mint J"); err != nil {
		t.Errorf("Rename() returned error: %v", err)
	}
	checkLearner(t, store, want)

	want.Role = learner.RoleAdmin
	if err := store.AppointAdmin(t.Context(), "mint@example.com"); err != nil {
		t.Errorf("AppointAdmin() returned error: %v", err)
	}
	checkLearner(t, store, want)

	want.LastLessonID = "school"
	if err := store.SetLastLesson(t.Context(), learner.LastLesson{LearnerID: "mint", LessonID: "school"}); err != nil {
		t.Errorf("SetLastLesson() returned error: %v", err)
	}
	checkLearner(t, store, want)

	for name, err := range map[string]error{
		"Rename":        store.Rename(t.Context(), "ton", "Ton"),
		"AppointAdmin":  store.AppointAdmin(t.Context(), "ton@example.com"),
		"SetLastLesson": store.SetLastLesson(t.Context(), learner.LastLesson{LearnerID: "ton", LessonID: "school"}),
	} {
		if !errors.Is(err, learner.ErrNotFound) {
			t.Errorf("%s() of nobody returned %v, want %v", name, err, learner.ErrNotFound)
		}
	}
}

var resetExpiry = time.Date(2026, 12, 26, 4, 0, 0, 0, time.UTC)

func storeWithReset(t *testing.T, tokenHash string) LearnerStore {
	t.Helper()
	store := storeWithMint(t)
	if err := store.SetPasswordReset(t.Context(), "mint@example.com", learner.PasswordReset{TokenHash: tokenHash, ExpiresAt: resetExpiry}); err != nil {
		t.Fatalf("SetPasswordReset() returned error: %v", err)
	}
	return store
}

// useReset is a change of the password just before resetExpiry.
func useReset(tokenHash string) learner.PasswordChange {
	return learner.PasswordChange{TokenHash: tokenHash, PasswordHash: []byte("new hash"), At: resetExpiry.Add(-time.Millisecond)}
}

// storedDocument returns the document of the account as it is in the database.
func storedDocument(t *testing.T, store LearnerStore, id string) bson.M {
	t.Helper()
	var document bson.M
	if err := store.collection.FindOne(t.Context(), byID(id)).Decode(&document); err != nil {
		t.Fatalf("read the document of %s: %v", id, err)
	}
	return document
}

func TestLearnerStoreKeepsAPasswordResetWithTheAccount(t *testing.T) {
	t.Parallel()
	store := storeWithReset(t, "first")

	want := bson.D{{Key: "tokenHash", Value: "first"}, {Key: "expiresAt", Value: bson.NewDateTimeFromTime(resetExpiry)}}
	if got := storedDocument(t, store, "mint")["passwordReset"]; !reflect.DeepEqual(got, want) {
		t.Errorf("passwordReset = %#v, want %#v", got, want)
	}
	checkLearner(t, store, mint())

	err := store.SetPasswordReset(t.Context(), "ton@example.com", learner.PasswordReset{TokenHash: "other", ExpiresAt: resetExpiry})
	if !errors.Is(err, learner.ErrNotFound) {
		t.Errorf("SetPasswordReset() of nobody returned %v, want %v", err, learner.ErrNotFound)
	}
}

func TestLearnerStoreResetsAPassword(t *testing.T) {
	t.Parallel()
	store := storeWithReset(t, "first")
	want := mint()
	want.PasswordHash, want.PasswordVersion = []byte("new hash"), 3

	got, err := store.ResetPassword(t.Context(), useReset("first"))

	if err != nil || !reflect.DeepEqual(got, want) {
		t.Errorf("ResetPassword() = %+v, %v, want %+v", got, err, want)
	}
	checkLearner(t, store, want)
	if reset, ok := storedDocument(t, store, "mint")["passwordReset"]; ok {
		t.Errorf("passwordReset = %v, want it removed", reset)
	}
}

func TestLearnerStoreRefusesAResetThatDoesNotWork(t *testing.T) {
	t.Parallel()
	expired := useReset("second")
	expired.At = resetExpiry
	for name, change := range map[string]learner.PasswordChange{
		"unknown":  useReset("another"),
		"replaced": useReset("first"),
		"expired":  expired,
		"empty":    useReset(""),
	} {
		t.Run(name, func(t *testing.T) {
			t.Parallel()
			store := storeWithReset(t, "first")
			if err := store.SetPasswordReset(t.Context(), "mint@example.com", learner.PasswordReset{TokenHash: "second", ExpiresAt: resetExpiry}); err != nil {
				t.Fatalf("SetPasswordReset() returned error: %v", err)
			}

			got, err := store.ResetPassword(t.Context(), change)

			if !errors.Is(err, learner.ErrNotFound) {
				t.Errorf("ResetPassword() = %+v, %v, want %v", got, err, learner.ErrNotFound)
			}
			checkLearner(t, store, mint())
		})
	}
}

func TestLearnerStoreUsesAPasswordResetOnce(t *testing.T) {
	t.Parallel()
	store := storeWithReset(t, "first")

	errs := compete(func(int) error {
		_, err := store.ResetPassword(t.Context(), useReset("first"))
		return err
	})

	checkOneSucceeded(t, errs, learner.ErrNotFound)
	want := mint()
	want.PasswordHash, want.PasswordVersion = []byte("new hash"), 3
	checkLearner(t, store, want)
}

// Documents that were written before password resets have neither a password
// version nor a reset.
func TestDocumentsWithoutAPasswordVersion(t *testing.T) {
	t.Parallel()
	database := openTestDatabase(t)
	expiresAt := time.Now().Add(time.Hour).UTC().Truncate(time.Millisecond)
	sum := sha256.Sum256([]byte("old token"))
	sessionHash := hex.EncodeToString(sum[:])
	insert := func(collection string, document bson.D) {
		if _, err := database.database.Collection(collection).InsertOne(t.Context(), document); err != nil {
			t.Fatal(err)
		}
	}
	insert(learnersCollection, bson.D{
		{Key: "_id", Value: "mint"},
		{Key: "name", Value: "Mint"},
		{Key: "email", Value: "mint@example.com"},
		{Key: "passwordHash", Value: []byte("hash")},
		{Key: "role", Value: learner.RoleLearner},
	})
	insert(sessionsCollection, bson.D{{Key: "_id", Value: sessionHash}, {Key: "learnerId", Value: "mint"}, {Key: "expiresAt", Value: expiresAt}})
	store := database.Learners()
	accounts := learner.NewAccounts(store, database.Sessions(), database.SignInTries(), time.Now)

	if account, _, err := accounts.Authenticate(t.Context(), "old token"); err != nil || account.ID != "mint" {
		t.Errorf("Authenticate() of an old session = %+v, %v, want mint", account, err)
	}
	if err := store.SetPasswordReset(t.Context(), "mint@example.com", learner.PasswordReset{TokenHash: "first", ExpiresAt: resetExpiry}); err != nil {
		t.Fatalf("SetPasswordReset() returned error: %v", err)
	}
	if account, err := store.ResetPassword(t.Context(), useReset("first")); err != nil || account.PasswordVersion != 1 {
		t.Errorf("ResetPassword() = version %d, %v, want 1", account.PasswordVersion, err)
	}
	if _, _, err := accounts.Authenticate(t.Context(), "old token"); !errors.Is(err, learner.ErrSignedOut) {
		t.Errorf("Authenticate() after the reset returned %v, want %v", err, learner.ErrSignedOut)
	}
}

func TestLearnerStoreOneAccountForAnAddress(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Learners()
	errs := compete(func(i int) error {
		account := mint()
		account.ID = string(rune('a' + i))
		return store.Create(t.Context(), account)
	})
	checkOneSucceeded(t, errs, learner.ErrEmailTaken)
}

func TestLearnerStoreDoesNotBlameTheAddressForATakenID(t *testing.T) {
	t.Parallel()
	other := mint()
	other.Email = "ton@example.com"
	if err := storeWithMint(t).Create(t.Context(), other); err == nil || errors.Is(err, learner.ErrEmailTaken) {
		t.Errorf("Create() with a taken ID returned %v, want another error than %v", err, learner.ErrEmailTaken)
	}
}

func TestLearnerStoreCompletesAnActivityOnce(t *testing.T) {
	t.Parallel()
	store := storeWithMint(t)
	completion := learner.Completion{LearnerID: "mint", ActivityID: "two", Points: 10}

	firsts := make([]bool, competitors)
	for i, err := range compete(func(i int) error {
		total, isFirst, err := store.CompleteActivity(t.Context(), completion)
		if firsts[i] = isFirst; total != 40 {
			t.Errorf("CompleteActivity() left %d points, want 40", total)
		}
		return err
	}) {
		if err != nil {
			t.Errorf("CompleteActivity() number %d returned error: %v", i, err)
		}
	}
	first := 0
	for _, isFirst := range firsts {
		if isFirst {
			first++
		}
	}
	if first != 1 {
		t.Errorf("%d calls were the first, want 1", first)
	}
	want := mint()
	want.Points = 40
	want.CompletedActivityIDs = []string{"one", "two"}
	checkLearner(t, store, want)

	completion.LearnerID = "ton"
	if _, _, err := store.CompleteActivity(t.Context(), completion); !errors.Is(err, learner.ErrNotFound) {
		t.Errorf("CompleteActivity() of nobody returned %v, want %v", err, learner.ErrNotFound)
	}
}

func TestLearnerStoreOpensAHintOnce(t *testing.T) {
	t.Parallel()
	store := storeWithMint(t)
	hint := learner.HintKey{ActivityID: "two", HintID: "h1"}
	for i, err := range compete(func(int) error {
		points, err := store.OpenHint(t.Context(), learner.HintPurchase{LearnerID: "mint", Hint: hint, Cost: 20})
		if points != 10 {
			t.Errorf("OpenHint() left %d points, want 10", points)
		}
		return err
	}) {
		if err != nil {
			t.Errorf("OpenHint() number %d returned error: %v", i, err)
		}
	}
	want := mint()
	want.Points = 10
	want.OpenedHints = append(want.OpenedHints, hint)
	checkLearner(t, store, want)
}

func TestLearnerStoreHintsCompeteForPoints(t *testing.T) {
	t.Parallel()
	store := storeWithMint(t)
	errs := compete(func(i int) error {
		hint := learner.HintKey{ActivityID: "two", HintID: string(rune('a' + i))}
		_, err := store.OpenHint(t.Context(), learner.HintPurchase{LearnerID: "mint", Hint: hint, Cost: 20})
		return err
	})
	checkOneSucceeded(t, errs, learner.ErrHintUnaffordable)

	all := learner.HintPurchase{LearnerID: "mint", Hint: learner.HintKey{ActivityID: "three", HintID: "h1"}, Cost: 10}
	if points, err := store.OpenHint(t.Context(), all); err != nil || points != 0 {
		t.Errorf("OpenHint() for all points = %d, %v, want 0", points, err)
	}
	all.LearnerID = "ton"
	if _, err := store.OpenHint(t.Context(), all); !errors.Is(err, learner.ErrNotFound) {
		t.Errorf("OpenHint() of nobody returned %v, want %v", err, learner.ErrNotFound)
	}
}

func TestLearnerStoreRanking(t *testing.T) {
	t.Parallel()
	store := openTestDatabase(t).Learners()
	for _, account := range []learner.Learner{
		{ID: "late", Points: 30, CreatedAt: time.Unix(20, 0)},
		{ID: "few", Points: 10, CreatedAt: time.Unix(5, 0)},
		{ID: "early", Points: 30, CreatedAt: time.Unix(10, 0)},
		{ID: "none", CreatedAt: time.Unix(1, 0)},
		{ID: "admin", Points: 90, Role: learner.RoleAdmin, CreatedAt: time.Unix(1, 0)},
	} {
		account.Name = "Name of " + account.ID
		account.Email = account.ID + "@example.com"
		account.Role = cmp.Or(account.Role, learner.RoleLearner)
		if err := store.Create(t.Context(), account); err != nil {
			t.Fatalf("Create(%s) returned error: %v", account.ID, err)
		}
	}

	top, err := store.ListTop(t.Context(), 3)
	want := []learner.ScoredLearner{
		{ID: "early", Name: "Name of early", Points: 30}, {ID: "late", Name: "Name of late", Points: 30}, {ID: "few", Name: "Name of few", Points: 10},
	}
	if err != nil || !slices.Equal(top, want) {
		t.Errorf("ListTop(3) = %v, %v, want %v", top, err, want)
	}
	for points, want := range map[int]int{30: 0, 10: 2, 0: 3} {
		if got, err := store.CountAbove(t.Context(), points); err != nil || got != want {
			t.Errorf("CountAbove(%d) = %d, %v, want %d", points, got, err, want)
		}
	}
}
