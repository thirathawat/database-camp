package coursejson

import "github.com/thirathawat/database-camp/internal/course"

type matchingJSON struct {
	Kind   string     `json:"kind"`
	Pairs  []pairJSON `json:"pairs"`
	Decoys []string   `json:"decoys"`
}

type pairJSON struct {
	Left  string `json:"left"`
	Right string `json:"right"`
}

func newMatchingJSON(exercise course.Matching) matchingJSON {
	return matchingJSON{
		Kind:   MatchingKind,
		Pairs:  convertAll(exercise.Pairs, func(pair course.Pair) pairJSON { return pairJSON(pair) }),
		Decoys: copyTexts(exercise.Decoys),
	}
}

func (m matchingJSON) exercise() course.Exercise {
	return course.Matching{
		Pairs:  convertAll(m.Pairs, func(pair pairJSON) course.Pair { return course.Pair(pair) }),
		Decoys: copyTexts(m.Decoys),
	}
}
