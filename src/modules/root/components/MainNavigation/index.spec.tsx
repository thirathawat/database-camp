import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { Role } from 'modules/api/constants';

describe('<MainNavigation />', async () => {
  const useHeightSpy = vi.fn();
  const useRevealSpy = vi.fn();
  vi.doMock('./hooks/useNavigationHeightProperty', () => ({
    default: useHeightSpy,
  }));

  vi.doMock('./hooks/useRevealFocus', () => ({
    default: useRevealSpy,
  }));

  const { default: MainNavigation } = await import('.');

  const renderAt = (path: string, role = Role.Learner) =>
    render(<MainNavigation account={{ id: 'learner-1', role }} />, {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
      ),
    });

  const navigation = () => screen.getByRole('navigation', { name: 'เมนูหลัก' });
  const places = () => within(navigation()).getAllByRole('link');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should hold the four places', () => {
        renderAt('/nowhere');

        expect(
          places().map((link) => [link.textContent, link.getAttribute('href')]),
        ).toEqual([
          ['คอร์สเรียน', '/course'],
          ['แบบทดสอบ', '/exams'],
          ['อันดับ', '/leaderboard'],
          ['โปรไฟล์', '/learners/learner-1'],
        ]);
      });

      it('should measure the navigation', () => {
        renderAt('/course');

        expect(useHeightSpy.mock.calls[0]?.[0].current).toBe(navigation());
      });

      it('should keep the focus clear of the navigation', () => {
        renderAt('/course');

        expect(useRevealSpy.mock.calls[0]?.[0].current).toBe(navigation());
      });
    });
  });

  describe('person is an admin', () => {
    describe('display', () => {
      it('should add the pages of admins as the last place', () => {
        renderAt('/admin', Role.Admin);

        expect(places().map((link) => link.textContent)).toEqual([
          'คอร์สเรียน',
          'แบบทดสอบ',
          'อันดับ',
          'โปรไฟล์',
          'จัดการ',
        ]);
        expect(places()[4]?.getAttribute('href')).toBe('/admin');
        expect(places()[4]?.getAttribute('aria-current')).toBe('page');
      });
    });
  });

  describe.each`
    path                                | marked        | current   | role
    ${'/lessons/design-1'}              | ${'คอร์สเรียน'} | ${'true'} | ${Role.Learner}
    ${'/lessons/design-1/activities/a'} | ${'คอร์สเรียน'} | ${'true'} | ${Role.Learner}
    ${'/exams/design-exam'}             | ${'แบบทดสอบ'} | ${'true'} | ${Role.Learner}
    ${'/attempts/attempt-1'}            | ${'แบบทดสอบ'} | ${'true'} | ${Role.Learner}
    ${'/learners/learner-1'}            | ${'โปรไฟล์'}   | ${'page'} | ${Role.Learner}
    ${'/admin/topics/new'}              | ${'จัดการ'}    | ${'true'} | ${Role.Admin}
    ${'/admin/topics/design'}           | ${'จัดการ'}    | ${'true'} | ${Role.Admin}
    ${'/admin/lessons/new'}             | ${'จัดการ'}    | ${'true'} | ${Role.Admin}
    ${'/admin/lessons/keys'}            | ${'จัดการ'}    | ${'true'} | ${Role.Admin}
    ${'/admin/lessons/a/activities/b'}  | ${'จัดการ'}    | ${'true'} | ${Role.Admin}
    ${'/admin/exams/new'}               | ${'จัดการ'}    | ${'true'} | ${Role.Admin}
    ${'/admin/exams/final'}             | ${'จัดการ'}    | ${'true'} | ${Role.Admin}
    ${'/admin/exams/a/questions/b'}     | ${'จัดการ'}    | ${'true'} | ${Role.Admin}
  `('path = $path', ({ path, marked, current, role }) => {
    describe('display', () => {
      it('should mark only the place that holds the page', () => {
        renderAt(path, role);

        expect(
          places()
            .filter((link) => link.hasAttribute('aria-current'))
            .map((link) => [
              link.textContent,
              link.getAttribute('aria-current'),
            ]),
        ).toEqual([[marked, current]]);
      });
    });
  });
});
