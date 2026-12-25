package coursejson

import "github.com/thirathawat/database-camp/internal/course"

type completionJSON struct {
	Kind   string      `json:"kind"`
	Blanks []blankJSON `json:"blanks"`
	Decoys []string    `json:"decoys"`
}

type blankJSON struct {
	ID     string `json:"id"`
	Before string `json:"before"`
	After  string `json:"after"`
	Text   string `json:"text"`
}

func newCompletionJSON(exercise course.Completion) completionJSON {
	return completionJSON{
		Kind:   CompletionKind,
		Blanks: convertAll(exercise.Blanks, func(blank course.Blank) blankJSON { return blankJSON(blank) }),
		Decoys: copyTexts(exercise.Decoys),
	}
}

func (c completionJSON) exercise() course.Exercise {
	return course.Completion{
		Blanks: convertAll(c.Blanks, func(blank blankJSON) course.Blank { return course.Blank(blank) }),
		Decoys: copyTexts(c.Decoys),
	}
}
