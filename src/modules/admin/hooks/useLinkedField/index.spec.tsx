import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('useLinkedField()', async () => {
  const { default: useLinkedField } = await import('.');

  const Page = () => {
    useLinkedField();
    return (
      <>
        <Link to="#hints%5B0%5D.text">field</Link>
        <Link to="#options">part</Link>
        <input name="hints[0].text" aria-label="คำใบ้" />
        <Link to="#pairs%5B0%5D">group</Link>
        <button type="button" id="options">
          เพิ่มตัวเลือก
        </button>
        <Link to="#name">folded</Link>
        <details>
          <summary>ตาราง</summary>
          <input name="name" aria-label="ชื่อ" />
        </details>
        <div id="pairs[0]">
          <select />
        </div>
      </>
    );
  };

  it.each([
    ['field', () => screen.getByRole('textbox', { name: 'คำใบ้' })],
    ['folded', () => screen.getByRole('textbox', { name: 'ชื่อ' })],
    ['part', () => screen.getByRole('button')],
    ['group', () => screen.getByRole('combobox')],
  ])('should go to the %s that a link names, each time', async (name, find) => {
    render(<Page />, { wrapper: MemoryRouter });

    for (let time = 0; time < 2; time++) {
      await userEvent.click(screen.getByRole('link', { name }));

      await waitFor(() => expect(document.activeElement).toBe(find()));
    }
  });

  it('should unfold what hides the field', async () => {
    render(<Page />, { wrapper: MemoryRouter });

    await userEvent.click(screen.getByRole('link', { name: 'folded' }));

    await waitFor(() =>
      expect(screen.getByRole<HTMLDetailsElement>('group').open).toBe(true),
    );
  });

  it('should show the page also when the address is written wrongly', () => {
    render(<Page />, {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={['/#%']}>{children}</MemoryRouter>
      ),
    });

    expect(screen.getByRole('textbox', { name: 'คำใบ้' })).toBeDefined();
  });
});
