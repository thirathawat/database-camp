export const REMOVE_DETERMINANT = ({
  determinant,
  dependency,
}: {
  determinant: string;
  dependency: string;
}): string => `ลบ${determinant} ของ ${dependency}`;
