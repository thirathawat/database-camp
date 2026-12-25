package coursejson

import "github.com/thirathawat/database-camp/internal/course"

type diagramDesignJSON struct {
	Kind         string      `json:"kind"`
	Solution     diagramJSON `json:"solution"`
	Given        diagramJSON `json:"given"`
	DecoyTables  []string    `json:"decoyTables"`
	DecoyColumns []string    `json:"decoyColumns"`
	ShowsGaps    bool        `json:"showsGaps"`
}

func newDiagramDesignJSON(exercise course.DiagramDesign) diagramDesignJSON {
	return diagramDesignJSON{
		Kind:         DiagramDesignKind,
		Solution:     newDiagramJSON(exercise.Solution),
		Given:        newDiagramJSON(exercise.Given),
		DecoyTables:  copyTexts(exercise.DecoyTables),
		DecoyColumns: copyTexts(exercise.DecoyColumns),
		ShowsGaps:    exercise.ShowsGaps,
	}
}

func (d diagramDesignJSON) exercise() course.Exercise {
	return course.DiagramDesign{
		Solution:     d.Solution.diagram(),
		Given:        d.Given.diagram(),
		DecoyTables:  copyTexts(d.DecoyTables),
		DecoyColumns: copyTexts(d.DecoyColumns),
		ShowsGaps:    d.ShowsGaps,
	}
}
