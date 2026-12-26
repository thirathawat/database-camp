import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LocalProblemCode } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

describe('useRevealedButton()', async () => {
  const { default: useRevealedButton } = await import('.');

  const Form = ({ problem }: { problem?: Problem }) => (
    <button ref={useRevealedButton(problem)} type="submit" />
  );

  it('should bring the button into view for each problem', () => {
    const { rerender } = render(<Form />);
    const scrollSpy = vi.spyOn(screen.getByRole('button'), 'scrollIntoView');
    rerender(<Form />);
    expect(scrollSpy).not.toHaveBeenCalled();

    rerender(<Form problem={{ code: LocalProblemCode.NoReply }} />);
    rerender(<Form problem={{ code: LocalProblemCode.NoReply }} />);

    expect(scrollSpy).toHaveBeenCalledTimes(2);
    expect(scrollSpy).toHaveBeenLastCalledWith({ block: 'nearest' });
  });
});
