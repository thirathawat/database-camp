export interface PartLink {
  id: string;
  title: string;
  /** What else tells it from the others, such as its kind. */
  detail: string;
  /** The page where it is edited. */
  to: string;
}

export interface PartLinksProps<Part extends PartLink> {
  parts: Part[];
  /** Names a part by its number, such as `กิจกรรมที่ 1`. */
  nameOf: (number: number) => string;
  onReorder: (parts: Part[]) => void;
}
