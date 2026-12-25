export enum AnswerStatus {
  /** The learner has not answered anything yet. */
  Unanswered = 'UNANSWERED',
  Partial = 'PARTIAL',
  /** The server would refuse the answer, so it has to be corrected. */
  Unfit = 'UNFIT',
  Complete = 'COMPLETE',
}

/** Sizes of the drawn diagram, in pixels before it is shrunk. */
export const PICTURE_SIZE = {
  fontSize: 16,
  /** Names are never drawn smaller. */
  minFontSize: 12,
  /** Room for an average letter of a name; the padding absorbs wider ones. */
  charWidth: 10,
  lineHeight: 22,
  boxPadding: 14,
  minBoxWidth: 96,
  boxHeight: 52,
  /** Between the ends of lines on one side of a table. */
  endSpacing: 16,
  rowGap: 72,
  columnGap: 16,
  /** From a table to the first line that runs beside or below it. */
  laneStart: 28,
  laneSpacing: 12,
  edge: 8,
};

/** The keys a column can be part of. */
export const KEYS = [
  { mark: 'isPrimaryKey', short: 'PK', long: 'Primary key' },
  { mark: 'isForeignKey', short: 'FK', long: 'Foreign key' },
] as const;
