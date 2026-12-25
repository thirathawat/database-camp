/** Something that gets one text, such as a blank or an item to sort. */
export interface SelectionPart {
  /** What the answer calls it. */
  key: string;
  control: string;
  /** What the learner calls it. */
  name: string;
}

export interface Selection {
  key: string;
  /** Empty while the part is not filled in. */
  text: string;
}

export interface FindSelectionProblemsParams {
  /** The parts of the exercise, at least one. */
  parts: SelectionPart[];
  offered: string[];
  chosen: Selection[];
}
