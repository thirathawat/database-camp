package main

import (
	"bytes"
	"cmp"
	"context"
	"crypto/rand"
	"errors"
	"io"
	"net"
	"net/http"
	"os"
	"regexp"
	"strconv"
	"strings"
	"syscall"
	"testing"
	"testing/fstest"
	"time"

	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/learner"
	"github.com/thirathawat/database-camp/internal/mongodb"
)

// testEnvironment returns the environment of a server with a database of its
// own, which is dropped after the test. TEST_MONGODB_URI names the server.
func testEnvironment(t *testing.T) func(string) string {
	t.Helper()
	if testing.Short() {
		t.Skip("needs MongoDB")
	}
	variables := map[string]string{
		"PORT":             "0",
		"MONGODB_URI":      cmp.Or(os.Getenv("TEST_MONGODB_URI"), "mongodb://127.0.0.1:27017"),
		"MONGODB_DATABASE": "test_" + rand.Text(),
	}
	t.Cleanup(func() {
		ctx := context.WithoutCancel(t.Context())
		client, err := mongo.Connect(options.Client().ApplyURI(variables["MONGODB_URI"]))
		if err != nil {
			t.Errorf("connect to the test database: %v", err)
			return
		}
		if err := errors.Join(client.Database(variables["MONGODB_DATABASE"]).Drop(ctx), client.Disconnect(ctx)); err != nil {
			t.Errorf("drop the test database: %v", err)
		}
	})
	return func(name string) string { return variables[name] }
}

func TestSeedTheContentOfTheRepository(t *testing.T) {
	t.Parallel()
	getenv := testEnvironment(t)
	var output bytes.Buffer
	if err := run(t.Context(), []string{"seed", "../../content"}, getenv, &output); err != nil {
		t.Fatalf("seed returned error: %v", err)
	}
	if want := "Loaded 7 topics, 17 lessons and 9 exams.\n"; output.String() != want {
		t.Errorf("seed wrote %q, want %q", &output, want)
	}
	if err := run(t.Context(), []string{"seed", "../../content"}, getenv, io.Discard); !errors.Is(err, course.ErrHasContent) {
		t.Errorf("a second seed returned %v, want %v", err, course.ErrHasContent)
	}
}

func TestSeedReadsTheFolderContentByDefault(t *testing.T) {
	getenv := testEnvironment(t)
	t.Chdir("../..")
	if err := run(t.Context(), []string{"seed"}, getenv, io.Discard); err != nil {
		t.Errorf("seed returned error: %v", err)
	}
}

func TestAppointAdmin(t *testing.T) {
	t.Parallel()
	getenv := testEnvironment(t)
	if err := run(t.Context(), []string{"admin", "mint@example.com"}, getenv, io.Discard); !errors.Is(err, learner.ErrNotFound) {
		t.Errorf("admin for an unknown address returned %v, want %v", err, learner.ErrNotFound)
	}

	database, err := mongodb.Open(t.Context(), getenv("MONGODB_URI"), getenv("MONGODB_DATABASE"))
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = database.Close(context.WithoutCancel(t.Context())) }()
	if err := database.Learners().Create(t.Context(), learner.Learner{ID: "mint", Email: "mint@example.com", Role: learner.RoleLearner}); err != nil {
		t.Fatal(err)
	}
	var output bytes.Buffer
	if err := run(t.Context(), []string{"admin", "Mint@example.com"}, getenv, &output); err != nil {
		t.Fatalf("admin returned error: %v", err)
	}
	if want := "Mint@example.com is an admin now.\n"; output.String() != want {
		t.Errorf("admin wrote %q, want %q", &output, want)
	}
	if account, err := database.Learners().Find(t.Context(), "mint"); err != nil || account.Role != learner.RoleAdmin {
		t.Errorf("role = %q, %v, want %q", account.Role, err, learner.RoleAdmin)
	}
}

func TestResetPassword(t *testing.T) {
	t.Parallel()
	getenv := testEnvironment(t)
	err := run(t.Context(), []string{"reset-password", "mint@example.com"}, getenv, io.Discard)
	if !errors.Is(err, learner.ErrNotFound) || !strings.Contains(err.Error(), "issue a reset link for mint@example.com") {
		t.Errorf("reset-password for an unknown address returned %v, want %v while it issues a reset link", err, learner.ErrNotFound)
	}

	database, err := mongodb.Open(t.Context(), getenv("MONGODB_URI"), getenv("MONGODB_DATABASE"))
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = database.Close(context.WithoutCancel(t.Context())) }()
	if err := database.Learners().Create(t.Context(), learner.Learner{ID: "mint", Email: "mint@example.com", Role: learner.RoleLearner}); err != nil {
		t.Fatal(err)
	}
	var output bytes.Buffer
	if err := run(t.Context(), []string{"reset-password", "Mint@example.com"}, getenv, &output); err != nil {
		t.Fatalf("reset-password returned error: %v", err)
	}
	// rand.Text returns 26 characters of base32.
	printed := regexp.MustCompile(`^/reset-password#([A-Z2-7]{26})\n` +
		`Put the address of the site in front of this path, and give it only to the owner of Mint@example\.com\. ` +
		`It works once, for one hour\.\n$`).FindStringSubmatch(output.String())
	if printed == nil {
		t.Fatalf("reset-password wrote %q, want a path with a token and what to do with it", &output)
	}
	// The printed hour is the one that the rules keep.
	for _, tt := range []struct {
		after time.Duration
		want  error
	}{
		{61 * time.Minute, learner.ErrResetLinkInvalid},
		{59 * time.Minute, nil},
	} {
		later := func() time.Time { return now().Add(tt.after) }
		accounts := learner.NewAccounts(database.Learners(), database.Sessions(), database.SignInTries(), later)
		if _, err := accounts.ResetPassword(t.Context(), learner.ChosenPassword{Token: printed[1], Password: "battery staple"}); !errors.Is(err, tt.want) {
			t.Errorf("ResetPassword() with the printed token after %v returned %v, want %v", tt.after, err, tt.want)
		}
	}
}

// sendRequest returns the response without its body.
func sendRequest(t *testing.T, method, url, body string) *http.Response {
	t.Helper()
	request, err := http.NewRequestWithContext(t.Context(), method, url, strings.NewReader(body))
	if err != nil {
		t.Fatal(err)
	}
	client := http.Client{Timeout: 5 * time.Second}
	response, err := client.Do(request)
	if err != nil {
		t.Fatalf("%s %s: %v", method, url, err)
	}
	if err := response.Body.Close(); err != nil {
		t.Errorf("close the body of %s %s: %v", method, url, err)
	}
	return response
}

func TestServeUntilStopped(t *testing.T) {
	t.Parallel()
	getenv := testEnvironment(t)
	ctx, stop := context.WithCancel(t.Context())
	output, input := io.Pipe()
	stopped := make(chan error, 1)
	go func() {
		stopped <- run(ctx, nil, getenv, input)
		close(stopped)
		_ = input.Close()
	}()
	// The database is dropped after this, once the server no longer uses it.
	t.Cleanup(func() {
		stop()
		for range stopped {
		}
	})

	line := make([]byte, 200)
	n, err := output.Read(line)
	if err != nil {
		t.Fatalf("the server wrote no address: %v, stopped with %v", err, <-stopped)
	}
	address := strings.TrimSpace(strings.TrimPrefix(string(line[:n]), "Database Camp is ready at "))
	for path, want := range map[string]int{"/healthz": http.StatusNoContent, "/api/me": http.StatusUnauthorized} {
		if response := sendRequest(t, http.MethodGet, address+path, ""); response.StatusCode != want {
			t.Errorf("GET %s answered %d, want %d", path, response.StatusCode, want)
		}
	}

	registration := `{"name":"Mint","email":"mint@example.com","password":"correct horse"}`
	response := sendRequest(t, http.MethodPost, address+"/api/accounts", registration)
	if cookies := response.Cookies(); response.StatusCode != http.StatusCreated || len(cookies) != 1 || !cookies[0].Secure {
		t.Errorf("registering answered %d with cookies %v, want %d with a secure one", response.StatusCode, cookies, http.StatusCreated)
	}

	stop()
	select {
	case err := <-stopped:
		if err != nil {
			t.Errorf("run() returned error: %v", err)
		}
	case <-time.After(10 * time.Second):
		t.Error("the server did not stop")
	}
}

// brokenOutput keeps what was written to it and then fails.
type brokenOutput struct{ written bytes.Buffer }

var errBrokenOutput = errors.New("nobody reads this")

func (o *brokenOutput) Write(data []byte) (int, error) {
	o.written.Write(data)
	return 0, errBrokenOutput
}

func TestServeClosesWhenItCannotTellItsAddress(t *testing.T) {
	t.Parallel()
	var output brokenOutput
	if err := run(t.Context(), nil, testEnvironment(t), &output); !errors.Is(err, errBrokenOutput) {
		t.Errorf("run() returned %v, want %v", err, errBrokenOutput)
	}
	address := strings.TrimSpace(strings.TrimPrefix(output.written.String(), "Database Camp is ready at http://"))
	if _, err := (&net.Dialer{}).DialContext(t.Context(), "tcp", address); !errors.Is(err, syscall.ECONNREFUSED) {
		t.Errorf("connecting to %q returned %v, want %v", address, err, syscall.ECONNREFUSED)
	}
}

func TestServeOnATakenPort(t *testing.T) {
	t.Parallel()
	taken, err := (&net.ListenConfig{}).Listen(t.Context(), "tcp", ":0")
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = taken.Close() }()
	environment := testEnvironment(t)
	getenv := func(name string) string {
		if name == "PORT" {
			return strconv.Itoa(taken.Addr().(*net.TCPAddr).Port)
		}
		return environment(name)
	}
	if err := run(t.Context(), nil, getenv, io.Discard); !errors.Is(err, syscall.EADDRINUSE) {
		t.Errorf("run() returned %v, want %v", err, syscall.EADDRINUSE)
	}
}

func TestReportFailure(t *testing.T) {
	var usage, failure bytes.Buffer
	reportFailure(&usage, errUsage)
	reportFailure(&failure, errBrokenOutput)
	if want := `usage:
  databasecamp                       serve the site
  databasecamp admin EMAIL           make the account with this address an admin
  databasecamp reset-password EMAIL  print a link that sets a new password
  databasecamp seed [FOLDER]         load the starting content, by default from content
`; usage.String() != want {
		t.Errorf("reportFailure() of the usage wrote %q, want %q", &usage, want)
	}
	if want := `level=ERROR msg="databasecamp stopped" error="nobody reads this"`; !strings.Contains(failure.String(), want) {
		t.Errorf("reportFailure() wrote %q, want it to contain %q", &failure, want)
	}
}

func TestNowIsWhatMongoDBKeeps(t *testing.T) {
	if got := now(); got.Location() != time.UTC || got.Nanosecond()%int(time.Millisecond) != 0 {
		t.Errorf("now() = %v, want UTC in whole milliseconds", got)
	}
}

func TestRunRefuses(t *testing.T) {
	environment := func(name string) string {
		return map[string]string{"ALLOW_HTTP": "maybe"}[name]
	}
	if err := run(t.Context(), nil, environment, io.Discard); err == nil || !strings.Contains(err.Error(), "ALLOW_HTTP") {
		t.Errorf("run() with a wrong ALLOW_HTTP returned %v, want an error that names it", err)
	}
	for _, args := range [][]string{{"sed"}, {"admin"}, {"admin", "a", "b"}, {"reset-password"}, {"reset-password", "a", "b"}, {"seed", "a", "b"}} {
		if err := run(t.Context(), args, func(string) string { return "" }, io.Discard); !errors.Is(err, errUsage) {
			t.Errorf("run(%q) returned %v, want %v", args, err, errUsage)
		}
	}
}

func TestReadStartingContent(t *testing.T) {
	files := fstest.MapFS{
		"README.md":           {Data: []byte("About")},
		"topics/design.json":  {Data: []byte(`{"title":"Design"}`)},
		"lessons/hotel.json":  {Data: []byte(`{"title":"Hotel"}`)},
		"exams/final.json":    {Data: []byte(`{"title":"Final"}`)},
		"exams/entrance.json": {Data: []byte(`{"title":"Entrance"}`)},
	}
	content, err := readStartingContent(files)
	if err != nil {
		t.Fatalf("readStartingContent() returned error: %v", err)
	}
	if content.Topics["design"].Title != "Design" || content.Lessons["hotel"].Title != "Hotel" || content.Exams["final"].Title != "Final" || len(content.Exams) != 2 {
		t.Errorf("readStartingContent() = %+v, want Design, Hotel, and Final with another exam", content)
	}

	files["lessons/hotel.json"] = &fstest.MapFile{Data: []byte(`{"name":"Hotel"}`)}
	files["exams/notes.txt"] = &fstest.MapFile{Data: []byte("Later")}
	delete(files, "topics/design.json")
	_, err = readStartingContent(files)
	for _, want := range []string{"topics", "lessons/hotel.json", "exams/notes.txt"} {
		if err == nil || !strings.Contains(err.Error(), want) {
			t.Errorf("readStartingContent() returned %v, want it to name %s", err, want)
		}
	}
}
