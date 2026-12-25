import { render, screen } from '@testing-library/react';
import { BookOpen } from 'lucide-react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<NavigationLink />', async () => {
  const { default: NavigationLink } = await import('.');

  const renderAt = (path: string) =>
    render(
      <NavigationLink
        label="คอร์สเรียน"
        address="/course"
        Icon={BookOpen}
        childPaths={['/lessons/:lessonId']}
      />,
      {
        wrapper: ({ children }) => (
          <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
        ),
      },
    );

  const link = () => screen.getByRole('link', { name: 'คอร์สเรียน' });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to the place with text and a hidden icon', () => {
        renderAt('/exams');

        expect(link().getAttribute('href')).toBe('/course');
        expect(link().querySelector('svg')?.getAttribute('aria-hidden')).toBe(
          'true',
        );
      });
    });
  });

  describe.each`
    path                    | current
    ${'/course'}            | ${'page'}
    ${'/course/'}           | ${'page'}
    ${'/lessons/design-1'}  | ${'true'}
    ${'/lessons/design-1/'} | ${'true'}
    ${'/exams'}             | ${null}
  `('path = $path', ({ path, current }) => {
    describe('display', () => {
      it('should mark whether it is the current place', () => {
        renderAt(path);

        expect(link().getAttribute('aria-current')).toBe(current);
      });
    });
  });
});
