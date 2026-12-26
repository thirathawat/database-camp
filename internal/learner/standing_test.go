package learner

import (
	"context"
	"errors"
	"fmt"
	"reflect"
	"slices"
	"testing"
	"time"

	"github.com/thirathawat/database-camp/internal/course"
)

type standingFixture struct {
	content
	standing *Standing
	learners *memoryLearners
	attempts *memoryAttempts
}

func newStandingFixture(learners ...Learner) standingFixture {
	f := standingFixture{content: newContent(), learners: newMemoryLearners(learners...), attempts: newMemoryAttempts()}
	f.standing = NewStanding(f.learners, f.attempts, f.topics, f.lessons, f.exams)
	return f
}

// joined returns a learner who registered that many hours after startTime.
func joined(id string, points, hours int) Learner {
	return Learner{ID: id, Name: "Name of " + id, Role: RoleLearner, Points: points, CreatedAt: startTime.Add(time.Duration(hours) * time.Hour)}
}

func ranked(id string, points, rank int) RankedLearner {
	return RankedLearner{ID: id, Name: "Name of " + id, Points: points, Rank: rank}
}

func admin(id string, points int) Learner {
	learner := joined(id, points, 0)
	learner.Role = RoleAdmin
	return learner
}

func TestLeaderboardSharesRanks(t *testing.T) {
	mint, fah := joined("mint", 30, 2), joined("fah", 10, 0)
	f := newStandingFixture(mint, fah, joined("ton", 30, 1), joined("may", 30, 3), admin("boss", 99))

	got, err := f.standing.ReadLeaderboard(context.Background(), fah)

	viewer := ranked("fah", 10, 4)
	want := Leaderboard{
		Learners: []RankedLearner{ranked("ton", 30, 1), ranked("mint", 30, 1), ranked("may", 30, 1), viewer},
		Viewer:   &viewer,
	}
	if err != nil || !reflect.DeepEqual(got, want) {
		t.Errorf("ReadLeaderboard = %+v, %v, want %+v", got, err, want)
	}
}

func TestLeaderboardSkipsAsManyPlacesAsShareARank(t *testing.T) {
	f := newStandingFixture(joined("mint", 30, 0), joined("ton", 30, 1), joined("fah", 10, 2))

	got, err := f.standing.ReadLeaderboard(context.Background(), admin("boss", 0))

	want := Leaderboard{Learners: []RankedLearner{ranked("mint", 30, 1), ranked("ton", 30, 1), ranked("fah", 10, 3)}}
	if err != nil || !reflect.DeepEqual(got, want) {
		t.Errorf("ReadLeaderboard = %+v, %v, want %+v without a viewer", got, err, want)
	}
}

func TestLeaderboardShowsTwentyAndTheViewer(t *testing.T) {
	var learners []Learner
	for i := range 25 {
		learners = append(learners, joined(fmt.Sprintf("learner-%02d", i), 100-i, 0))
	}
	f := newStandingFixture(learners...)

	got, err := f.standing.ReadLeaderboard(context.Background(), learners[24])
	if err != nil {
		t.Fatalf("ReadLeaderboard: %v", err)
	}

	if len(got.Learners) != 20 || got.Learners[19] != ranked("learner-19", 81, 20) {
		t.Errorf("learners = %+v, want the first 20", got.Learners)
	}
	if want := ranked("learner-24", 76, 25); got.Viewer == nil || *got.Viewer != want {
		t.Errorf("viewer = %+v, want %+v", got.Viewer, want)
	}
}

func TestProfile(t *testing.T) {
	mint := joined("mint", 30, 0)
	mint.Email = "mint@example.com"
	mint.CompletedActivityIDs = []string{"choice", "school-only", "removed"}
	f := newStandingFixture(mint, joined("ton", 40, 1))
	attempt := func(id, examID string, hours int, isPassed bool) Attempt {
		return Attempt{ID: id, LearnerID: "mint", ExamID: examID, Kind: course.TopicExam, IsPassed: isPassed, SubmittedAt: startTime.Add(time.Duration(hours) * time.Hour)}
	}
	f.attempts = newMemoryAttempts(
		attempt("1", "final", 3, true),
		attempt("2", "design-exam", 1, true),
		attempt("3", "keys-exam", 0, false),
		attempt("4", "design-exam", 4, true),
	)
	f.standing = NewStanding(f.learners, f.attempts, f.topics, f.lessons, f.exams)
	// A badge keeps its name when the exam is withdrawn.
	f.exams.document("design-exam").Published = false
	// A topic without activities has no progress to show.
	f.topics.documents = append(f.topics.documents, topic("sql", "SQL", 3))
	f.exams.documents = append(f.exams.documents, published("sql-exam", topicExam("sql", "Joiner")))

	got, err := f.standing.ReadProfile(context.Background(), "mint")

	want := Profile{
		ID:       "mint",
		Name:     "Name of mint",
		Points:   30,
		Rank:     2,
		JoinedAt: startTime,
		Badges:   []EarnedBadge{{ExamID: "design-exam", Name: "Designer"}, {ExamID: "final", Name: "Graduate"}},
		Topics: []TopicProgress{
			{ID: "design", Title: "Design", CompletedCount: 2, ActivityCount: 4},
			{ID: "keys", Title: "Keys", ActivityCount: 1},
		},
	}
	if err != nil || !reflect.DeepEqual(got, want) {
		t.Errorf("ReadProfile = %+v, %v, want %+v", got, err, want)
	}
}

func TestProfileOfAnAdminHasNoRank(t *testing.T) {
	f := newStandingFixture(admin("boss", 30), joined("ton", 40, 1))

	got, err := f.standing.ReadProfile(context.Background(), "boss")

	var topicIDs []string
	for _, topic := range got.Topics {
		topicIDs = append(topicIDs, topic.ID)
	}
	if err != nil || got.Rank != 0 || got.Points != 30 || !slices.Equal(topicIDs, []string{"design", "keys"}) {
		t.Errorf("ReadProfile = %+v, %v, want no rank", got, err)
	}
}

func TestProfileOfNobody(t *testing.T) {
	f := newStandingFixture()

	if _, err := f.standing.ReadProfile(context.Background(), "gone"); !errors.Is(err, ErrNotFound) {
		t.Errorf("ReadProfile error = %v, want %v", err, ErrNotFound)
	}
}

func TestStandingPassesOnStorageFailures(t *testing.T) {
	profile := func(f standingFixture) error {
		_, err := f.standing.ReadProfile(context.Background(), "mint")
		return err
	}
	leaderboard := func(f standingFixture) error {
		_, err := f.standing.ReadLeaderboard(context.Background(), joined("mint", 30, 0))
		return err
	}
	tests := []struct {
		name string
		fail func(standingFixture)
		act  func(standingFixture) error
	}{
		{"profile, learner", func(f standingFixture) { f.learners.fails["find"] = true }, profile},
		{"profile, content", func(f standingFixture) { f.topics.fails["list"] = true }, profile},
		{"profile, attempts", func(f standingFixture) { f.attempts.fails["list"] = true }, profile},
		{"profile, rank", func(f standingFixture) { f.learners.fails["count above"] = true }, profile},
		{"leaderboard, list", func(f standingFixture) { f.learners.fails["list top"] = true }, leaderboard},
		{"leaderboard, rank", func(f standingFixture) { f.learners.fails["count above"] = true }, leaderboard},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			f := newStandingFixture(joined("mint", 30, 0))
			test.fail(f)

			if err := test.act(f); !errors.Is(err, errStorage) {
				t.Errorf("error = %v, want %v", err, errStorage)
			}
		})
	}
}
