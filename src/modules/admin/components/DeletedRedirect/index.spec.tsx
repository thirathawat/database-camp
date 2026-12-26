import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ContentCollection } from 'modules/api/constants';

describe('<DeletedRedirect />', async () => {
  const { default: DeletedRedirect } = await import('.');

  describe('normal behavior', () => {
    describe('event', () => {
      it.each([
        ['Keys', 'ลบบทเรียน “Keys” แล้ว'],
        [' ', 'ลบบทเรียน “บทเรียนที่ยังไม่มีชื่อ” แล้ว'],
      ])('should show the list and name "%s"', (title, notice) => {
        const router = createMemoryRouter(
          [
            {
              path: '/admin/lessons/keys',
              element: (
                <DeletedRedirect
                  collection={ContentCollection.Lessons}
                  title={title}
                />
              ),
            },
            { path: '/admin', element: <p>รายการเนื้อหา</p> },
          ],
          { initialEntries: ['/admin/lessons/keys'] },
        );

        render(<RouterProvider router={router} />);

        expect(screen.getByText('รายการเนื้อหา')).toBeDefined();
        expect(router.state.historyAction).toBe('REPLACE');
        expect(router.state.location.state).toEqual({ notice });
      });
    });
  });
});
