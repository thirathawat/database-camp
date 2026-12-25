import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Cardinality } from 'modules/api/constants';
import RelationshipRow from '.';

const onChangeSpy = vi.fn();

describe('<RelationshipRow />', () => {
  describe('added relationship', () => {
    describe('event', () => {
      it('should report a choice and its removal', async () => {
        const user = userEvent.setup();
        const relationship = { from: '', to: '', cardinality: '' as const };
        render(
          <RelationshipRow
            id="q1"
            index={0}
            relationship={relationship}
            tableNames={['guest']}
            isRemovable
            onChange={onChangeSpy}
          />,
        );

        await user.selectOptions(
          screen.getByRole('combobox', {
            name: 'ความสัมพันธ์ที่ 1, ชนิดความสัมพันธ์',
          }),
          'MANY_TO_MANY',
        );
        await user.click(
          screen.getByRole('button', { name: 'ลบความสัมพันธ์ที่ 1' }),
        );

        expect(onChangeSpy.mock.calls).toEqual([
          [
            {
              type: 'changeRelationship',
              relationship: 0,
              value: { ...relationship, cardinality: 'MANY_TO_MANY' },
            },
          ],
          [{ type: 'removeRelationship', relationship: 0 }],
        ]);
      });
    });
  });

  describe('given relationship', () => {
    describe('display', () => {
      it('should be written out without controls', () => {
        const given = {
          from: 'guest',
          to: 'stay',
          cardinality: Cardinality.OneToOne,
        };
        render(
          <RelationshipRow
            id="q1"
            index={0}
            relationship={given}
            given={given}
            tableNames={['guest', 'stay']}
            isRemovable={false}
            onChange={onChangeSpy}
          />,
        );

        expect(screen.getByRole('listitem').textContent).toBe(
          'guestหนึ่งต่อหนึ่งstay',
        );
        expect(screen.queryAllByRole('combobox')).toEqual([]);
      });
    });
  });
});
