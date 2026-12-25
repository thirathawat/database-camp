export interface FitPartsParams<Part> {
  parts: Part[];
  /** How many of them the exercise has a place for; the rest were added. */
  placeCount: number;
  /** Empties the texts of a part that are not offered. */
  fit: (part: Part, index: number) => Part;
  getTexts: (part: Part) => string[];
}
