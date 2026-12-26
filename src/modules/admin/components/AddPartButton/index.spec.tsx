import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<AddPartButton />', async () => {
  const onClickSpy = vi.fn();

  const { default: AddPartButton } = await import('.');

  const renderButton = (errorMessage?: string) =>
    render(
      <AddPartButton
        path="activities"
        errorMessage={errorMessage}
        onClick={onClickSpy}
      >
        เพิ่มกิจกรรม
      </AddPartButton>,
    );

  describe('normal behavior', () => {
    describe('event', () => {
      it('should report a press', async () => {
        renderButton();

        await userEvent.click(
          screen.getByRole('button', { name: 'เพิ่มกิจกรรม' }),
        );

        expect(onClickSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('list has a problem', () => {
    describe('display', () => {
      it('should be where the problem leads, and tell it', () => {
        renderButton('เพิ่มอย่างน้อยหนึ่งกิจกรรม');

        expect(
          screen.getByRole('button', {
            description: 'เพิ่มอย่างน้อยหนึ่งกิจกรรม',
          }).id,
        ).toBe('activities');
      });
    });
  });
});
