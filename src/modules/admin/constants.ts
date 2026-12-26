/** What the last action on a document did. */
export enum EditorNotice {
  Saved = 'saved',
  /** The latest version took the place of what was entered. */
  LatestOpened = 'latestOpened',
}
