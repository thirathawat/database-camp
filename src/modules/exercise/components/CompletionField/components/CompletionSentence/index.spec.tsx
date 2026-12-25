import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import CompletionSentence from '.';

const onTextChangeSpy = vi.fn();

describe('<CompletionSentence />', () => {
  describe('normal behavior', () => {
    describe('event', () => {
      it('should report the text with the blank it fills', async () => {
        const user = userEvent.setup();
        render(
          <CompletionSentence
            id="q1-blank-0"
            index={0}
            blank={{ id: 'one', before: 'A', after: '' }}
            text=""
            options={[{ value: 'x', label: 'x' }]}
            onTextChange={onTextChangeSpy}
          />,
        );

        await user.selectOptions(
          screen.getByRole('combobox', { name: 'ช่องว่างที่ 1: A ___' }),
          'x',
        );

        expect(onTextChangeSpy).toHaveBeenCalledExactlyOnceWith({
          blankId: 'one',
          text: 'x',
        });
      });
    });
  });
});
