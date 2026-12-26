import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { EditorAction } from 'modules/admin/constants';
import type { PartProblem } from 'modules/admin/types';
import { ContentProblemCode } from 'modules/api/constants';

describe('<ProblemSummary />', async () => {
  const { default: ProblemSummary } = await import('.');

  const missing = (path: string): PartProblem => ({
    path,
    code: ContentProblemCode.Missing,
  });
  const summary = (refusalCount: number, problems: PartProblem[]) => (
    <>
      <ProblemSummary
        editor={{ problems, refusalCount, refusedAction: EditorAction.Save }}
      />
      <input aria-label="ชื่อ" />
    </>
  );
  const renderSummary = (refusalCount: number, problems: PartProblem[]) => {
    const { rerender } = render(summary(refusalCount, problems), {
      wrapper: MemoryRouter,
    });
    return (nextCount: number, next: PartProblem[]) =>
      rerender(summary(nextCount, next));
  };
  const both = [missing('title'), missing('activities[0].title')];

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to each part that has to change', () => {
        renderSummary(1, both);

        expect(
          screen.getByRole('heading', { name: 'แก้ 2 จุดนี้ก่อนบันทึก' }),
        ).toBeDefined();
        expect(
          screen
            .getAllByRole('link')
            .map((link) => [link.textContent, link.getAttribute('href')]),
        ).toEqual([
          ['กรอกชื่อ', '/#title'],
          ['กิจกรรมที่ 1: กรอกชื่อ', '/#activities%5B0%5D.title'],
        ]);
      });

      it('should lead to the page of each part when there are several', () => {
        render(
          <ProblemSummary
            editor={{
              problems: both,
              refusalCount: 1,
              refusedAction: EditorAction.Publish,
            }}
            toPage={(path) => (path === 'title' ? '/lesson' : '/activity')}
          />,
          { wrapper: MemoryRouter },
        );

        expect(
          screen.getByRole('heading', { name: 'แก้ 2 จุดนี้ก่อนเผยแพร่' }),
        ).toBeDefined();
        expect(
          screen.getAllByRole('link').map((link) => link.getAttribute('href')),
        ).toEqual(['/lesson#title', '/activity#activities%5B0%5D.title']);
      });

      it('should take the focus for each refusal', () => {
        const rerender = renderSummary(1, both);
        const title = screen.getByRole('heading');
        expect(document.activeElement).toBe(title);
        screen.getByRole('textbox').focus();

        rerender(2, both);

        expect(document.activeElement).toBe(title);
      });

      it('should leave the focus alone while the problems are being solved', () => {
        const rerender = renderSummary(1, both);
        const field = screen.getByRole('textbox');
        field.focus();

        rerender(1, []);
        expect(screen.queryByRole('heading')).toBeNull();
        rerender(1, both);

        expect(document.activeElement).toBe(field);
      });
    });
  });
});
