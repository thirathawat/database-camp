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
        <input name="hints[0].text" />
        <p id="options" tabIndex={-1}>
          เพิ่มตัวเลือก
        </p>
      </>
    );
  };

  it.each([
    ['field', () => screen.getByRole('textbox')],
    ['part', () => screen.getByText('เพิ่มตัวเลือก')],
  ])('should go to the %s that a link names, each time', async (name, find) => {
    render(<Page />, { wrapper: MemoryRouter });

    for (let time = 0; time < 2; time++) {
      await userEvent.click(screen.getByRole('link', { name }));

      await waitFor(() => expect(document.activeElement).toBe(find()));
    }
  });

  it('should show the page also when the address is written wrongly', () => {
    render(<Page />, {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={['/#%']}>{children}</MemoryRouter>
      ),
    });

    expect(screen.getByRole('textbox')).toBeDefined();
  });
});
