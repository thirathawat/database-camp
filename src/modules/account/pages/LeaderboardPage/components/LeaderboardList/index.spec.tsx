import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<LeaderboardList />', async () => {
  const { default: LeaderboardList } = await import('.');

  const learners = [
    { id: 'learner-1', name: 'Mint', points: 30, rank: 1 },
    { id: 'learner-3', name: 'Ton', points: 30, rank: 1 },
    { id: 'learner-4', name: 'Fah', points: 10, rank: 3 },
  ];

  const renderList = (viewerId?: string) =>
    render(<LeaderboardList learners={learners} viewerId={viewerId} />, {
      wrapper: MemoryRouter,
    });

  /** Each row's learner, and whether it says that this is the viewer. */
  const rows = () =>
    screen
      .getAllByRole('listitem')
      .map((row) => [
        within(row).getByRole('link').textContent,
        row.textContent.includes('(คุณ)'),
      ]);

  describe('normal behavior', () => {
    describe('display', () => {
      it('should list the learners in the given order', () => {
        renderList();

        expect(screen.getByRole('list').tagName).toBe('OL');
        expect(rows()).toEqual([
          ['Mint', false],
          ['Ton', false],
          ['Fah', false],
        ]);
      });
    });
  });

  describe('viewer is listed', () => {
    describe('display', () => {
      it('should mark only that row', () => {
        renderList('learner-3');

        expect(rows()).toEqual([
          ['Mint', false],
          ['Ton', true],
          ['Fah', false],
        ]);
      });
    });
  });
});
