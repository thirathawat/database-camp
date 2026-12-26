package coursejson

import "github.com/thirathawat/database-camp/internal/course"

type peerReviewJSON struct {
	Kind              string       `json:"kind"`
	DiagramActivityID string       `json:"diagramActivityId"`
	Samples           []sampleJSON `json:"samples"`
}

type sampleJSON struct {
	ID      string      `json:"id"`
	Diagram diagramJSON `json:"diagram"`
}

func newPeerReviewJSON(exercise course.PeerReview) peerReviewJSON {
	return peerReviewJSON{
		Kind:              PeerReviewKind,
		DiagramActivityID: exercise.DiagramActivityID,
		Samples: convertAll(exercise.Samples, func(sample course.SampleDiagram) sampleJSON {
			return sampleJSON{
				ID:      sample.ID,
				Diagram: newDiagramJSON(sample.Diagram),
			}
		}),
	}
}

func (p peerReviewJSON) exercise() course.Exercise {
	return course.PeerReview{
		DiagramActivityID: p.DiagramActivityID,
		Samples: convertAll(p.Samples, func(sample sampleJSON) course.SampleDiagram {
			return course.SampleDiagram{
				ID:      sample.ID,
				Diagram: sample.Diagram.diagram(),
			}
		}),
	}
}
