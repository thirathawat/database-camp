package server

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strings"
	"testing"
	"time"

	"github.com/thirathawat/database-camp/internal/course"
	"github.com/thirathawat/database-camp/internal/learner"
)

func mint() learner.Learner {
	return learner.Learner{ID: "learner-1", Name: "Mint", Email: "mint@example.com", Role: learner.RoleLearner, Points: 30}
}

func admin() learner.Learner {
	return learner.Learner{ID: "learner-2", Name: "Admin", Email: "admin@example.com", Role: learner.RoleAdmin}
}

// stubAccounts knows the people by their token and records what it was asked.
type stubAccounts struct {
	people       map[string]learner.Learner
	renewedUntil time.Time
	err          error
	calls        []any
}

func (s *stubAccounts) Register(_ context.Context, registration learner.Registration) (learner.SignedIn, error) {
	s.calls = append(s.calls, registration)
	return learner.SignedIn{Learner: mint(), Token: "new-token", ExpiresAt: expiry()}, s.err
}

func (s *stubAccounts) SignIn(_ context.Context, credentials learner.Credentials) (learner.SignedIn, error) {
	s.calls = append(s.calls, credentials)
	return learner.SignedIn{Learner: mint(), Token: "new-token", ExpiresAt: expiry()}, s.err
}

func (s *stubAccounts) ResetPassword(_ context.Context, chosenPassword learner.ChosenPassword) (learner.SignedIn, error) {
	s.calls = append(s.calls, chosenPassword)
	return learner.SignedIn{Learner: mint(), Token: "new-token", ExpiresAt: expiry()}, s.err
}

func (s *stubAccounts) SignOut(_ context.Context, token string) error {
	s.calls = append(s.calls, token)
	return s.err
}

func (s *stubAccounts) Authenticate(_ context.Context, token string) (learner.Learner, time.Time, error) {
	if token == "broken" {
		return learner.Learner{}, time.Time{}, errors.New("database is down")
	}
	person, ok := s.people[token]
	if !ok {
		return learner.Learner{}, time.Time{}, learner.ErrSignedOut
	}
	return person, s.renewedUntil, nil
}

func (s *stubAccounts) Rename(_ context.Context, account learner.Learner, name string) (learner.Learner, error) {
	s.calls = append(s.calls, name)
	account.Name = name
	return account, s.err
}

func expiry() time.Time { return time.Date(2027, 1, 2, 3, 0, 0, 0, time.UTC) }

func newStubAccounts() *stubAccounts {
	return &stubAccounts{people: map[string]learner.Learner{"mint": mint(), "admin": admin()}}
}

// sendAs is send with the session cookie of a person.
func sendAs(t *testing.T, token string, handler http.Handler, method, path string, body []byte) *httptest.ResponseRecorder {
	t.Helper()
	request := httptest.NewRequestWithContext(t.Context(), method, path, strings.NewReader(string(body)))
	request.AddCookie(&http.Cookie{Name: "session", Value: token})
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	return response
}

func sessionCookie(t *testing.T, response *httptest.ResponseRecorder) *http.Cookie {
	t.Helper()
	cookies := response.Result().Cookies()
	if len(cookies) != 1 || cookies[0].Name != "session" {
		t.Fatalf("cookies = %v, want one named session", cookies)
	}
	return cookies[0]
}

func TestStartingASession(t *testing.T) {
	for _, tt := range []struct {
		path, request string
		status        int
		want          any
	}{
		{"/api/accounts", "requests/register", 201, learner.Registration{Name: "Mint", Email: "mint@example.com", Password: "correct horse"}},
		{"/api/session", "requests/sign-in", 200, learner.Credentials{Email: "mint@example.com", Password: "correct horse"}},
		{"/api/password-resets", "requests/reset-password", 200, learner.ChosenPassword{Token: "MADEUPRESETTOKENFORSAMPLES", Password: "battery staple"}},
	} {
		t.Run(tt.path, func(t *testing.T) {
			accounts := newStubAccounts()
			response := send(t, New(Config{Accounts: accounts}), "POST", tt.path, readSample(t, tt.request))
			if response.Code != tt.status {
				t.Fatalf("answered %d %s, want %d", response.Code, response.Body, tt.status)
			}
			if !reflect.DeepEqual(accounts.calls, []any{tt.want}) {
				t.Errorf("called with %+v, want %+v", accounts.calls, tt.want)
			}
			checkJSON(t, response.Body.Bytes(), readSample(t, "responses/account"))
			cookie := sessionCookie(t, response)
			if cookie.Value != "new-token" || !cookie.HttpOnly || !cookie.Secure || cookie.SameSite != http.SameSiteLaxMode || cookie.Path != "/" || !cookie.Expires.Equal(expiry()) {
				t.Errorf("cookie = %+v, want a secure one that holds new-token for the whole site until %v", cookie, expiry())
			}
		})
	}
}

func TestSessionWithoutHTTPS(t *testing.T) {
	response := send(t, New(Config{Accounts: newStubAccounts(), AllowsHTTP: true}), "POST", "/api/session", readSample(t, "requests/sign-in"))
	if sessionCookie(t, response).Secure {
		t.Error("cookie is secure, but the server runs without HTTPS")
	}
}

func TestAccountRefusals(t *testing.T) {
	for _, tt := range []struct {
		err    error
		status int
		code   string
	}{
		{learner.ErrCredentialsWrong, 401, "CREDENTIALS_WRONG"},
		{learner.ErrTooManySignIns, 429, "TOO_MANY_SIGN_INS"},
		{learner.ErrEmailTaken, 409, "EMAIL_TAKEN"},
		{learner.ErrNameInvalid, 422, "NAME_INVALID"},
		{learner.ErrEmailInvalid, 422, "EMAIL_INVALID"},
		{learner.ErrPasswordInvalid, 422, "PASSWORD_INVALID"},
		{learner.ErrResetLinkInvalid, 410, "RESET_LINK_INVALID"},
	} {
		t.Run(tt.code, func(t *testing.T) {
			accounts := newStubAccounts()
			accounts.err = tt.err
			for _, request := range [][2]string{
				{"/api/accounts", "requests/register"}, {"/api/session", "requests/sign-in"}, {"/api/password-resets", "requests/reset-password"},
			} {
				response := send(t, New(Config{Accounts: accounts}), "POST", request[0], readSample(t, request[1]))
				checkRefusal(t, response, tt.status, tt.code)
				if cookies := response.Result().Cookies(); len(cookies) > 0 {
					t.Errorf("%s set %v with a refusal", request[0], cookies)
				}
			}
		})
	}
}

func TestRequestsThatCannotBeRead(t *testing.T) {
	accounts, study, exams := newStubAccounts(), &stubStudy{}, &stubExams{}
	server := New(Config{Accounts: accounts, Study: study, Exams: exams})
	for _, route := range [][2]string{
		{"POST", "/api/accounts"}, {"POST", "/api/session"}, {"POST", "/api/password-resets"}, {"PATCH", "/api/me"}, {"PUT", "/api/me/lesson"},
		{"POST", "/api/activities/a/answers"}, {"PUT", "/api/activities/a/hints/b"}, {"PUT", "/api/exams/a/attempts/b"},
	} {
		for _, body := range []string{"", "{", `{"unknown":1}`} {
			t.Run(route[0]+" "+route[1]+" "+body, func(t *testing.T) {
				checkRefusal(t, sendAs(t, "mint", server, route[0], route[1], []byte(body)), 400, "BAD_REQUEST")
			})
		}
	}
	if accounts.calls != nil || study.request != nil || exams.request != nil {
		t.Errorf("called %v, %v, %v, want nothing", accounts.calls, study.request, exams.request)
	}
}

func TestSignOut(t *testing.T) {
	accounts := newStubAccounts()
	server := New(Config{Accounts: accounts})
	response := sendAs(t, "mint", server, "DELETE", "/api/session", nil)
	if response.Code != 204 || response.Body.Len() > 0 || !reflect.DeepEqual(accounts.calls, []any{"mint"}) {
		t.Errorf("answered %d %q after %v, want 204 after signing out mint", response.Code, response.Body, accounts.calls)
	}
	if cookie := sessionCookie(t, response); !cookie.Expires.Before(time.Now()) || cookie.Value != "" || cookie.Path != "/" {
		t.Errorf("cookie = %+v, want it removed", cookie)
	}

	if response := send(t, server, "DELETE", "/api/session", nil); response.Code != 204 || len(accounts.calls) != 1 {
		t.Errorf("without a session answered %d after %v, want 204 without another call", response.Code, accounts.calls)
	}

	accounts.err = errors.New("database is down")
	response = sendAs(t, "mint", server, "DELETE", "/api/session", nil)
	checkRefusal(t, response, 500, "UNEXPECTED")
	if cookies := response.Result().Cookies(); len(cookies) > 0 {
		t.Errorf("a failed sign-out set %v", cookies)
	}
}

func TestMe(t *testing.T) {
	accounts := newStubAccounts()
	server := New(Config{Accounts: accounts})
	for token, sample := range map[string]string{"mint": "responses/account", "admin": "responses/admin-account"} {
		response := sendAs(t, token, server, "GET", "/api/me", nil)
		checkJSON(t, response.Body.Bytes(), readSample(t, sample))
		if cookies := response.Result().Cookies(); len(cookies) > 0 {
			t.Errorf("a session that was not renewed set %v", cookies)
		}
	}

	response := sendAs(t, "mint", server, "PATCH", "/api/me", readSample(t, "requests/rename"))
	if response.Code != 200 || !strings.Contains(response.Body.String(), `"name":"Mint J"`) || !reflect.DeepEqual(accounts.calls, []any{"Mint J"}) {
		t.Errorf("renaming answered %d %s after %v, want 200 with the name Mint J", response.Code, response.Body, accounts.calls)
	}
}

func TestSessionIsRenewed(t *testing.T) {
	accounts := newStubAccounts()
	accounts.renewedUntil = expiry()
	cookie := sessionCookie(t, sendAs(t, "mint", New(Config{Accounts: accounts}), "GET", "/api/me", nil))
	if cookie.Value != "mint" || !cookie.Expires.Equal(expiry()) || !cookie.HttpOnly || !cookie.Secure {
		t.Errorf("cookie = %+v, want the same token until %v", cookie, expiry())
	}
}

// protectedRoutes are the routes that need a session.
var protectedRoutes = [][2]string{
	{"GET", "/api/me"}, {"PATCH", "/api/me"}, {"PUT", "/api/me/lesson"}, {"GET", "/api/course"}, {"GET", "/api/lessons/a"},
	{"POST", "/api/activities/a/answers"}, {"PUT", "/api/activities/a/hints/b"}, {"GET", "/api/activities/a/submission"},
	{"GET", "/api/exams"}, {"GET", "/api/exams/a"}, {"PUT", "/api/exams/a/attempts/b"}, {"GET", "/api/attempts/a"},
	{"GET", "/api/learners/a"}, {"GET", "/api/leaderboard"},
}

// adminRoutes are the routes that need an admin.
var adminRoutes = [][2]string{
	{"GET", "/api/admin/topics"}, {"POST", "/api/admin/topics"}, {"GET", "/api/admin/topics/a"}, {"PUT", "/api/admin/topics/a"}, {"DELETE", "/api/admin/topics/a"},
	{"GET", "/api/admin/lessons"}, {"POST", "/api/admin/lessons"}, {"GET", "/api/admin/lessons/a"}, {"PUT", "/api/admin/lessons/a"}, {"DELETE", "/api/admin/lessons/a"},
	{"PUT", "/api/admin/lessons/a/publication"}, {"DELETE", "/api/admin/lessons/a/publication"},
	{"GET", "/api/admin/exams"}, {"POST", "/api/admin/exams"}, {"GET", "/api/admin/exams/a"}, {"PUT", "/api/admin/exams/a"}, {"DELETE", "/api/admin/exams/a"},
	{"PUT", "/api/admin/exams/a/publication"}, {"DELETE", "/api/admin/exams/a/publication"},
}

func TestRoutesNeedASession(t *testing.T) {
	server := New(Config{Accounts: newStubAccounts()})
	for _, route := range append(protectedRoutes, adminRoutes...) {
		checkRefusal(t, send(t, server, route[0], route[1], nil), 401, "SIGNED_OUT")
		checkRefusal(t, sendAs(t, "ended", server, route[0], route[1], nil), 401, "SIGNED_OUT")
	}
	checkRefusal(t, sendAs(t, "broken", server, "GET", "/api/me", nil), 500, "UNEXPECTED")
}

func TestAdminRoutesNeedAnAdmin(t *testing.T) {
	server := New(Config{Accounts: newStubAccounts()})
	for _, route := range adminRoutes {
		checkRefusal(t, sendAs(t, "mint", server, route[0], route[1], nil), 403, "ADMIN_ONLY")
	}
}

func TestAdminReachesTheEditors(t *testing.T) {
	topics, lessons, exams := &recordingEditor[course.Topic]{}, &recordingEditor[course.Lesson]{}, &recordingEditor[course.Exam]{}
	server := New(Config{Accounts: newStubAccounts(), TopicEditor: topics, LessonEditor: lessons, ExamEditor: exams})
	for _, name := range []string{"topics", "lessons", "exams"} {
		if response := sendAs(t, "admin", server, "GET", "/api/admin/"+name, nil); response.Code != 200 {
			t.Errorf("GET %s answered %d %s", name, response.Code, response.Body)
		}
	}
	if len(topics.calls) != 1 || len(lessons.calls) != 1 || len(exams.calls) != 1 {
		t.Errorf("calls = %v %v %v, want one each", topics.calls, lessons.calls, exams.calls)
	}
	checkRefusal(t, sendAs(t, "admin", server, "PUT", "/api/admin/topics/a/publication", nil), 404, "NOT_FOUND")
}

func TestOtherSitesCannotChangeAnything(t *testing.T) {
	accounts := newStubAccounts()
	server := New(Config{Accounts: accounts})
	request := httptest.NewRequestWithContext(t.Context(), "POST", "/api/session", strings.NewReader(string(readSample(t, "requests/sign-in"))))
	request.Header.Set("Sec-Fetch-Site", "cross-site")
	response := httptest.NewRecorder()
	server.ServeHTTP(response, request)
	checkRefusal(t, response, 403, "CROSS_SITE")
	if accounts.calls != nil {
		t.Errorf("called %v, want nothing", accounts.calls)
	}
}

func TestUnknownAPIAddress(t *testing.T) {
	server := New(Config{Accounts: newStubAccounts()})
	for _, route := range [][2]string{{"GET", "/api/nothing"}, {"GET", "/api"}, {"DELETE", "/api/course"}} {
		checkRefusal(t, send(t, server, route[0], route[1], nil), 404, "NOT_FOUND")
	}
}

func TestHealth(t *testing.T) {
	var err error
	server := New(Config{Accounts: newStubAccounts(), CheckHealth: func(context.Context) error { return err }})
	if response := send(t, server, "GET", "/healthz", nil); response.Code != 204 {
		t.Errorf("answered %d, want 204", response.Code)
	}
	err = errors.New("database is down")
	if response := send(t, server, "GET", "/healthz", nil); response.Code != 503 {
		t.Errorf("without a database answered %d, want 503", response.Code)
	}
}
