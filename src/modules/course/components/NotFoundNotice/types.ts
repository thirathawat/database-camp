export interface NotFoundNoticeProps {
  /** What is not there, as the title of the page. */
  title: string;
  /** What became of what the learner was doing. */
  note?: string;
  /** For a notice that replaced what the learner was using. */
  shouldFocusTitle?: boolean;
}
