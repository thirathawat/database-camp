import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DependencyItem from '.';

const onChangeSpy = vi.fn();
const dependency = { determinants: ['a'], dependent: 'b' };

describe('<DependencyItem />', () => {
  describe('added by the learner', () => {
    describe('event', () => {
      it('should be removable and name its parts', async () => {
        const user = userEvent.setup();
        render(
          <DependencyItem
            id="q1"
            index={1}
            dependency={dependency}
            options={['a', 'b']}
            canAddParts
            onChange={onChangeSpy}
          />,
        );

        await user.click(
          screen.getByRole('button', { name: 'ลบ dependency ที่ 2' }),
        );

        expect(
          screen.getByRole('group', { name: 'dependency ที่ 2' }),
        ).toBeDefined();
        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'removeDependency',
          dependency: 1,
        });
      });
    });
  });

  describe('given with its column', () => {
    describe('display', () => {
      it('should write the column out and not remove the dependency', () => {
        render(
          <DependencyItem
            id="q1"
            index={0}
            dependency={dependency}
            given={{ determinants: [], dependent: 'b' }}
            options={['a', 'b']}
            canAddParts
            onChange={onChangeSpy}
          />,
        );

        expect(screen.getByText('b', { selector: 'span' })).toBeDefined();
        expect(
          screen.queryByRole('button', { name: 'ลบ dependency ที่ 1' }),
        ).toBeNull();
      });
    });
  });
});
