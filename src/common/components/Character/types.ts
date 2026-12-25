/** The character is never sad or angry. */
export type CharacterMood = 'smile' | 'think';

export interface CharacterProps {
  mood: CharacterMood;
  /** Where the parent sizes and places the drawing. */
  className?: string;
}
