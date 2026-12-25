import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<LeaderboardRow />', async () => {
  const { default: LeaderboardRow } = await import('.');

  const learner = { id: 'learner-3', name: 'Ton', points: 30, rank: 2 };

  const renderRow = (isViewer = false) =>
    render(<LeaderboardRow learner={learner} isViewer={isViewer} />, {
      wrapper: MemoryRouter,
    });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should give rank, name and points in words', () => {
        renderRow();

        expect(screen.getByRole('listitem').textContent).toBe(
          'อันดับ 2Ton30 แต้ม',
        );
      });

      it('should link the name to the profile', () => {
        renderRow();

        expect(
          screen.getByRole('link', { name: 'Ton' }).getAttribute('href'),
        ).toBe('/learners/learner-3');
      });
    });
  });

  describe('learner is the viewer', () => {
    describe('display', () => {
      it('should mark the row in words', () => {
        renderRow(true);

        expect(screen.getByRole('listitem').textContent).toBe(
          'อันดับ 2Ton (คุณ)30 แต้ม',
        );
      });
    });
  });
});
