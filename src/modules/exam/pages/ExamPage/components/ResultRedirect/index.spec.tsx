import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it, vi } from 'vitest';

describe('<ResultRedirect />', async () => {
  const removeSpy = vi.fn();
  vi.doMock('modules/exam/utils/draftStorage', () => ({
    default: { remove: removeSpy },
  }));

  const { default: ResultRedirect } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should drop the draft and put the result in place', () => {
        const router = createMemoryRouter([
          {
            path: '/',
            element: (
              <ResultRedirect
                learnerId="learner-1"
                examId="placement"
                attemptId="attempt-2"
              />
            ),
          },
          { path: '/attempts/:attemptId', element: <p>ผล</p> },
        ]);

        render(<RouterProvider router={router} />);

        expect(screen.getByText('ผล')).toBeDefined();
        expect(router.state.location.pathname).toBe('/attempts/attempt-2');
        expect(router.state.historyAction).toBe('REPLACE');
        expect(removeSpy).toHaveBeenCalledWith({
          learnerId: 'learner-1',
          examId: 'placement',
        });
      });
    });
  });
});
