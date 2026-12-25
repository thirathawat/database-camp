import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import useFocusAfterRender from '.';

function Probe() {
  const [count, setCount] = useState(0);
  const focusAfterRender = useFocusAfterRender();
  const handleClick = () => {
    focusAfterRender(['new']);
    setCount(count + 1);
  };
  return (
    <>
      <button type="button" onClick={handleClick}>
        เพิ่ม
      </button>
      {count > 0 && <input id="new" aria-label="ใหม่" />}
    </>
  );
}

describe('useFocusAfterRender()', () => {
  it('should focus what the next render brings, only once', async () => {
    const user = userEvent.setup();
    render(<Probe />);
    await user.click(screen.getByRole('button'));
    expect(document.activeElement).toBe(screen.getByRole('textbox'));

    screen.getByRole('button').focus();

    expect(document.activeElement).toBe(screen.getByRole('button'));
  });
});
