export interface MarkdownProps {
  /** Markdown of a lesson or a question. HTML in it stays text. */
  children: string;
  /** Where the parent places the text. */
  className?: string;
}
