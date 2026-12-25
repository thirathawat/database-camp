import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<TopicCard />', async () => {
  const { default: TopicCard } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be an item with the title and the summary', () => {
        render(<TopicCard title="ER Model" summary="วาดภาพข้อมูล" />);

        expect(screen.getByRole('listitem').textContent).toBe(
          'ER Modelวาดภาพข้อมูล',
        );
        expect(
          screen.getByRole('heading', { level: 3, name: 'ER Model' }),
        ).toBeDefined();
      });
    });
  });
});
