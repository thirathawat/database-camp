import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<ProfileSummary />', async () => {
  const { default: ProfileSummary } = await import('.');

  const joinedAt = '2026-12-01T03:00:00Z';
  const adminNote = 'บัญชีผู้ดูแลไม่มีอันดับ และไม่อยู่ในตารางอันดับ';

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the name, the points and the rank', () => {
        render(
          <ProfileSummary
            name="Mint"
            points={30}
            rank={4}
            joinedAt={joinedAt}
          />,
        );

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'Mint',
        );
        expect(screen.getByText('30 แต้ม')).toBeDefined();
        expect(screen.getByText('อันดับ 4')).toBeDefined();
        expect(screen.queryByText(adminNote)).toBeNull();
      });
    });
  });

  describe('date of joining', () => {
    describe('display', () => {
      it('should give the day in Bangkok with the Buddhist year', () => {
        render(
          <ProfileSummary
            name="Mint"
            points={30}
            joinedAt="2026-12-31T17:30:00Z"
          />,
        );

        expect(screen.getByText('เข้าร่วมเมื่อ 1 มกราคม 2570')).toBeDefined();
      });
    });
  });

  describe('there is no rank', () => {
    describe('display', () => {
      it('should say that an admin has none', () => {
        render(<ProfileSummary name="Admin" points={0} joinedAt={joinedAt} />);

        expect(screen.getByText(adminNote)).toBeDefined();
        expect(screen.getByText('0 แต้ม')).toBeDefined();
        expect(screen.queryByText(/^อันดับ/)).toBeNull();
      });
    });
  });
});
