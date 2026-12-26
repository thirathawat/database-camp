package coursejson

import "github.com/thirathawat/database-camp/internal/course"

type lessonJSON struct {
	TopicID    string         `json:"topicId"`
	Title      string         `json:"title"`
	Text       string         `json:"text"`
	VideoURL   string         `json:"videoUrl"`
	Position   int            `json:"position"`
	Activities []activityJSON `json:"activities"`
}

type activityJSON struct {
	ID       string       `json:"id"`
	Title    string       `json:"title"`
	Story    string       `json:"story"`
	Prompt   string       `json:"prompt"`
	Points   int          `json:"points"`
	Exercise exerciseJSON `json:"exercise"`
	Hints    []hintJSON   `json:"hints"`
}

type hintJSON struct {
	ID   string `json:"id"`
	Text string `json:"text"`
	Cost int    `json:"cost"`
}

func newLessonJSON(lesson course.Lesson) lessonJSON {
	return lessonJSON{
		TopicID:    lesson.TopicID,
		Title:      lesson.Title,
		Text:       lesson.Text,
		VideoURL:   lesson.VideoURL,
		Position:   lesson.Position,
		Activities: convertAll(lesson.Activities, newActivityJSON),
	}
}

func (l lessonJSON) lesson() course.Lesson {
	return course.Lesson{
		TopicID:    l.TopicID,
		Title:      l.Title,
		Text:       l.Text,
		VideoURL:   l.VideoURL,
		Position:   l.Position,
		Activities: convertAll(l.Activities, activityJSON.activity),
	}
}

func newActivityJSON(activity course.Activity) activityJSON {
	return activityJSON{
		ID:       activity.ID,
		Title:    activity.Title,
		Story:    activity.Story,
		Prompt:   activity.Prompt,
		Points:   activity.Points,
		Exercise: exerciseJSON{exercise: activity.Exercise},
		Hints:    convertAll(activity.Hints, func(hint course.Hint) hintJSON { return hintJSON(hint) }),
	}
}

func (a activityJSON) activity() course.Activity {
	return course.Activity{
		ID:       a.ID,
		Title:    a.Title,
		Story:    a.Story,
		Prompt:   a.Prompt,
		Points:   a.Points,
		Exercise: a.Exercise.exercise,
		Hints:    convertAll(a.Hints, func(hint hintJSON) course.Hint { return course.Hint(hint) }),
	}
}
