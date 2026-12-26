package coursejson

import "github.com/thirathawat/database-camp/internal/course"

type groupingJSON struct {
	Kind   string      `json:"kind"`
	Groups []groupJSON `json:"groups"`
}

type groupJSON struct {
	Name  string   `json:"name"`
	Items []string `json:"items"`
}

func newGroupingJSON(exercise course.Grouping) groupingJSON {
	return groupingJSON{
		Kind: GroupingKind,
		Groups: convertAll(exercise.Groups, func(group course.Group) groupJSON {
			return groupJSON{
				Name:  group.Name,
				Items: copyTexts(group.Items),
			}
		}),
	}
}

func (g groupingJSON) exercise() course.Exercise {
	return course.Grouping{
		Groups: convertAll(g.Groups, func(group groupJSON) course.Group {
			return course.Group{
				Name:  group.Name,
				Items: copyTexts(group.Items),
			}
		}),
	}
}
