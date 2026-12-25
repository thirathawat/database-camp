import { render, screen, within } from '@testing-library/react';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const TOPICS_FOLDER = 'content/topics';

/** The topics of the starting content, in the order of the course. */
const readStartingTopics = () =>
  readdirSync(resolve(TOPICS_FOLDER))
    .map(
      (file) =>
        JSON.parse(readFileSync(resolve(TOPICS_FOLDER, file), 'utf8')) as {
          title: string;
          summary: string;
          position: number;
        },
    )
    .sort((first, second) => first.position - second.position);

describe('<TopicList />', async () => {
  const { default: TopicList } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the topics of the starting content in order', () => {
        render(<TopicList />);

        const shown = screen.getAllByRole('listitem').map((item) => ({
          title: within(item).getByRole('heading').textContent,
          summary: item.querySelector('p')?.textContent,
        }));
        const written = readStartingTopics().map(({ title, summary }) => ({
          title,
          summary,
        }));
        expect(written).toHaveLength(7);
        expect(shown).toEqual(written);
      });

      it('should say that they are what the learner will learn', () => {
        render(<TopicList />);

        expect(
          screen.getByRole('region', { name: 'สิ่งที่จะได้เรียน' }),
        ).toBeDefined();
      });
    });
  });
});
