import { render, screen } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('useExamEditing()', async () => {
  const { default: useExamEditing } = await import('.');

  const Page = () => {
    const { topics } = useExamEditing();
    return <p>{topics.length} หัวข้อ</p>;
  };

  it('should give what the editor around the page holds', () => {
    render(
      <MemoryRouter>
        <Routes>
          <Route element={<Outlet context={{ topics: [{}, {}] }} />}>
            <Route path="/" element={<Page />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('2 หัวข้อ')).toBeDefined();
  });
});
