package coursejson

import "github.com/thirathawat/database-camp/internal/course"

type functionalDependenciesJSON struct {
	Kind         string           `json:"kind"`
	Dependencies []dependencyJSON `json:"dependencies"`
	Decoys       []string         `json:"decoys"`
	ShowsGaps    bool             `json:"showsGaps"`
}

type dependencyJSON struct {
	Determinants []termJSON `json:"determinants"`
	Dependent    termJSON   `json:"dependent"`
}

type termJSON struct {
	Text  string `json:"text"`
	Given bool   `json:"isGiven"`
}

func newFunctionalDependenciesJSON(exercise course.FunctionalDependencies) functionalDependenciesJSON {
	return functionalDependenciesJSON{
		Kind: FunctionalDependenciesKind,
		Dependencies: convertAll(exercise.Dependencies, func(dependency course.Dependency) dependencyJSON {
			return dependencyJSON{
				Determinants: convertAll(dependency.Determinants, func(term course.Term) termJSON { return termJSON(term) }),
				Dependent:    termJSON(dependency.Dependent),
			}
		}),
		Decoys:    copyTexts(exercise.Decoys),
		ShowsGaps: exercise.ShowsGaps,
	}
}

func (f functionalDependenciesJSON) exercise() course.Exercise {
	return course.FunctionalDependencies{
		Dependencies: convertAll(f.Dependencies, func(dependency dependencyJSON) course.Dependency {
			return course.Dependency{
				Determinants: convertAll(dependency.Determinants, func(term termJSON) course.Term { return course.Term(term) }),
				Dependent:    course.Term(dependency.Dependent),
			}
		}),
		Decoys:    copyTexts(f.Decoys),
		ShowsGaps: f.ShowsGaps,
	}
}
