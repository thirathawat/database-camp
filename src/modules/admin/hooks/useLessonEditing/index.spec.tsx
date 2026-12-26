import { render, screen } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('useLessonEditing()', async () => {
  const { default: useLessonEditing } = await import('.');

  const Page = () => {
    const { otherLessons } = useLessonEditing();
    return <p>อีก {otherLessons.length} บท</p>;
  };

  it('should give what the editor around the page holds', () => {
    render(
      <MemoryRouter>
        <Routes>
          <Route element={<Outlet context={{ otherLessons: [{}, {}] }} />}>
            <Route path="/" element={<Page />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('อีก 2 บท')).toBeDefined();
  });
});
