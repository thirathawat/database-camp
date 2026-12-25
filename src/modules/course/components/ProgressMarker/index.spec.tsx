import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<ProgressMarker />', async () => {
  const { default: ProgressMarker } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the number to those who look only', () => {
        render(<ProgressMarker number={3} />);

        expect(screen.getByText('3').getAttribute('aria-hidden')).toBe('true');
        expect(screen.queryByRole('img')).toBeNull();
      });
    });
  });

  describe('it is done', () => {
    describe('display', () => {
      it('should say so with a check mark in place of the number', () => {
        const { container } = render(
          <ProgressMarker number={3} doneLabel="เรียนแล้ว" />,
        );

        const check = screen.getByRole('img', { name: 'เรียนแล้ว' });
        expect(container.firstChild).toBe(check);
        expect(screen.queryByText('3')).toBeNull();
      });
    });
  });
});
