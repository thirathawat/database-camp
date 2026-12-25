package course

import (
	"fmt"
	"net/url"
	"slices"
)

// Lesson is a text to read followed by activities.
type Lesson struct {
	TopicID string
	Title   string
	// Text is Markdown.
	Text string
	// VideoURL is empty when the lesson has no video.
	VideoURL string
	// Position orders the lessons of a topic.
	Position   int
	Activities []Activity
}

// Activity is one exercise in a lesson. The story is optional.
type Activity struct {
	ID       string
	Title    string
	Story    string
	Prompt   string
	Points   int
	Exercise Exercise
	Hints    []Hint
}

// Hint is a text that helps with an activity and costs points to open.
type Hint struct {
	ID   string
	Text string
	Cost int
}

// Activity returns the activity with id and whether the lesson has it.
func (l Lesson) Activity(id string) (Activity, bool) {
	i := slices.IndexFunc(l.Activities, func(activity Activity) bool { return activity.ID == id })
	if i < 0 {
		return Activity{}, false
	}
	return l.Activities[i], true
}

// GradeReview grades answer to review, which has to be part of the complete
// lesson, for the diagram that the learner reviewed. The errors are those of
// PeerReview.Grade.
func (l Lesson) GradeReview(review PeerReview, answer Answer, reviewed Diagram) (bool, error) {
	drawn, _ := l.Activity(review.DiagramActivityID)
	design, ok := drawn.Exercise.(DiagramDesign)
	if !ok {
		return false, fmt.Errorf("activity %q is not a diagram to review", review.DiagramActivityID)
	}
	return review.Grade(answer, reviewed, design.Solution)
}

// draftProblems lists what no lesson may have, not even a draft: activities and
// hints without an ID or with a repeated one.
func (l Lesson) draftProblems() []Problem {
	var list problemList
	ids := textSet{}
	for i, activity := range l.Activities {
		list.requireUnique(ids, activity.ID, "activities[%d].id", i)
		for j, hint := range activity.Hints {
			list.requireUnique(ids, hint.ID, "activities[%d].hints[%d].id", i, j)
		}
	}
	return list.problems
}

// problems lists what keeps the lesson from being published.
func (l Lesson) problems(topicIDs textSet) []Problem {
	list := problemList{problems: l.draftProblems()}
	list.requireKnown(topicIDs.has(l.TopicID), l.TopicID, "topicId")
	list.requirePresent(l.Title, "title")
	list.requirePresent(l.Text, "text")
	if l.VideoURL != "" && !isHTTPS(l.VideoURL) {
		list.add(BadLink, "videoUrl")
	}
	if len(l.Activities) == 0 {
		list.add(TooFew, "activities")
	}

	diagramIDs := textSet{}
	for i, activity := range l.Activities {
		path := fmt.Sprintf("activities[%d]", i)
		list.addAll(activity.problems(), path)
		switch exercise := activity.Exercise.(type) {
		case DiagramDesign:
			diagramIDs.add(activity.ID)
		case PeerReview:
			if !isBlank(exercise.DiagramActivityID) && !diagramIDs.has(exercise.DiagramActivityID) {
				list.add(Unknown, "%s.exercise.diagramActivityId", path)
			}
		}
	}
	return list.problems
}

// problems leaves out the IDs, which the lesson checks.
func (a Activity) problems() []Problem {
	var list problemList
	list.requirePresent(a.Title, "title")
	list.requirePresent(a.Prompt, "prompt")
	if a.Points <= 0 {
		list.add(TooSmall, "points")
	}
	if a.Exercise == nil {
		list.add(Missing, "exercise")
	} else {
		list.addAll(a.Exercise.Problems(), "exercise")
	}
	for i, hint := range a.Hints {
		list.requirePresent(hint.Text, "hints[%d].text", i)
		if hint.Cost < 0 {
			list.add(TooSmall, "hints[%d].cost", i)
		}
	}
	return list.problems
}

func isHTTPS(address string) bool {
	link, err := url.Parse(address)
	return err == nil && link.Scheme == "https" && link.Hostname() != ""
}
