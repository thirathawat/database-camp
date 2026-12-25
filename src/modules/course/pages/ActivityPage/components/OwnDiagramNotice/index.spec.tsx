import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<OwnDiagramNotice />', async () => {
  const { default: OwnDiagramNotice } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to the diagram activity that comes first', () => {
        render(
          <MemoryRouter>
            <OwnDiagramNotice lessonId="hotel" activityId="draw" />
          </MemoryRouter>,
        );

        expect(
          screen.getByText('ต้องส่งแผนภาพของตัวเองก่อน จึงจะตรวจแผนภาพได้'),
        ).toBeDefined();
        expect(
          screen
            .getByRole('link', { name: 'ไปทำกิจกรรมแผนภาพ' })
            .getAttribute('href'),
        ).toBe('/lessons/hotel/activities/draw');
      });
    });
  });
});
