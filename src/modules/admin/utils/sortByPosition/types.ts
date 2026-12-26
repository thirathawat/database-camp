/** What decides the place of a topic or lesson in its list. */
export interface PositionedDocument {
  id: string;
  content: { title: string; position: number };
}
