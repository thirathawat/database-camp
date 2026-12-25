import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<NotFoundNotice />', async () => {
  const { default: NotFoundNotice } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say what is not there and lead to the course', () => {
        render(
          <MemoryRouter>
            <NotFoundNotice title="ไม่มีบทเรียนนี้" />
          </MemoryRouter>,
        );

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'ไม่มีบทเรียนนี้',
        );
        expect(
          screen
            .getByRole('link', { name: 'ไปที่คอร์สเรียน' })
            .getAttribute('href'),
        ).toBe('/course');
        expect(document.activeElement).toBe(document.body);
      });
    });
  });

  describe('it replaces what the learner was using', () => {
    const notice = (
      <NotFoundNotice
        title="ไม่มีบทเรียนนี้"
        note="คำตอบที่ส่งยังไม่ได้นับผล"
        shouldFocusTitle
      />
    );

    describe('display', () => {
      it('should say what became of it, and go to the title', () => {
        render(<MemoryRouter>{notice}</MemoryRouter>);

        expect(screen.getByText('คำตอบที่ส่งยังไม่ได้นับผล')).toBeDefined();
        expect(document.activeElement).toBe(
          screen.getByRole('heading', { level: 1 }),
        );
      });

      it('should go to the title with nothing more to say', () => {
        render(
          <MemoryRouter>
            <NotFoundNotice title="ไม่มีบทเรียนนี้" shouldFocusTitle />
          </MemoryRouter>,
        );

        expect(document.activeElement).toBe(
          screen.getByRole('heading', { level: 1 }),
        );
      });

      it('should leave the focus of a learner who moved on', () => {
        const view = (content?: typeof notice) => (
          <MemoryRouter>
            <input aria-label="คำตอบ" />
            {content}
          </MemoryRouter>
        );
        const { rerender } = render(view());
        screen.getByRole('textbox').focus();

        rerender(view(notice));

        expect(document.activeElement).toBe(screen.getByRole('textbox'));
      });
    });
  });
});
