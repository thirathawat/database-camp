import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DeterminantList from '.';

const onChangeSpy = vi.fn();

describe('<DeterminantList />', () => {
  describe('parts can be added', () => {
    describe('event', () => {
      it('should fix the given determinant and remove an added one', async () => {
        const user = userEvent.setup();
        render(
          <DeterminantList
            id="q1"
            index={0}
            dependency={{ determinants: ['guest_id', 'name'], dependent: '' }}
            given={{ determinants: ['guest_id'], dependent: '' }}
            options={['name']}
            canAddParts
            onChange={onChangeSpy}
          />,
        );

        await user.click(
          screen.getByRole('button', {
            name: 'ลบตัวกำหนดที่ 2 ของ dependency ที่ 1',
          }),
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'removeDeterminant',
          dependency: 0,
          determinant: 1,
        });
        expect(screen.getAllByRole('combobox')).toHaveLength(1);
        expect(screen.getAllByRole('button')).toHaveLength(2);
      });
    });
  });
});
