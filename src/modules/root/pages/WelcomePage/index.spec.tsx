import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

describe('<WelcomePage />', async () => {
  vi.doMock('./components/TrialExercise', () => ({
    default: () => <p>ข้อทดลอง</p>,
  }));
  const { default: WelcomePage } = await import('.');

  const renderPage = () => render(<WelcomePage />, { wrapper: MemoryRouter });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say first what the learner will be able to do', () => {
        renderPage();

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'ออกแบบฐานข้อมูลเป็น ด้วยการลงมือทำ',
        );
        expect(
          screen.getByText(
            'อ่านบทเรียนสั้นๆ แล้วฝึกกับโจทย์ ตั้งแต่ตารางแรกจนถึงการออกแบบฐานข้อมูลทั้งระบบ',
          ),
        ).toBeDefined();
      });

      it('should offer one way to start, which leads to registering', () => {
        renderPage();

        const links = screen.getAllByRole('link');
        expect(links).toHaveLength(1);
        expect(links[0]?.textContent).toBe('เริ่มเรียน');
        expect(links[0]?.getAttribute('href')).toBe('/register');
        expect(links[0]?.className).toContain('nextStep');
      });

      it('should then offer an exercise to try and what the course covers', () => {
        renderPage();

        const exercise = screen.getByText('ข้อทดลอง');
        const topics = screen.getByRole('region', {
          name: 'สิ่งที่จะได้เรียน',
        });
        expect(exercise.compareDocumentPosition(topics)).toBe(
          Node.DOCUMENT_POSITION_FOLLOWING,
        );
      });
    });
  });
});
