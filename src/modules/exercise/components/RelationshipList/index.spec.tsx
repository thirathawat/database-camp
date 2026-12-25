import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Cardinality } from 'modules/api/constants';
import RelationshipList from '.';

const onChangeSpy = vi.fn();

describe('<RelationshipList />', () => {
  describe('parts can be added', () => {
    describe('event', () => {
      it('should add a relationship', async () => {
        const user = userEvent.setup();
        render(
          <RelationshipList
            id="q1"
            relationships={[]}
            given={[]}
            tableNames={[]}
            canAddParts
            onChange={onChangeSpy}
          />,
        );

        await user.click(screen.getByRole('button', { name: 'เพิ่มความสัมพันธ์' }));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'addRelationship',
        });
      });
    });
  });

  describe('one given and one added', () => {
    describe('display', () => {
      it('should let only the added one be changed and removed', () => {
        const relationship = {
          from: 'guest',
          to: 'stay',
          cardinality: Cardinality.OneToMany,
        };

        render(
          <RelationshipList
            id="q1"
            relationships={[relationship, relationship]}
            given={[relationship]}
            tableNames={['guest', 'stay']}
            canAddParts
            onChange={onChangeSpy}
          />,
        );

        expect(
          screen
            .getAllByRole('combobox')
            .map((list) => list.getAttribute('aria-label')),
        ).toEqual([
          'ความสัมพันธ์ที่ 2, ตารางแรก',
          'ความสัมพันธ์ที่ 2, ชนิดความสัมพันธ์',
          'ความสัมพันธ์ที่ 2, ตารางที่สอง',
        ]);
        expect(
          screen
            .getAllByRole('button', { name: /^ลบ/ })
            .map((button) => button.getAttribute('aria-label')),
        ).toEqual(['ลบความสัมพันธ์ที่ 2']);
      });
    });
  });

  describe('nothing to relate', () => {
    describe('display', () => {
      it('should show nothing', () => {
        const { container } = render(
          <RelationshipList
            id="q1"
            relationships={[]}
            given={[]}
            tableNames={[]}
            canAddParts={false}
            onChange={onChangeSpy}
          />,
        );

        expect(container.firstChild).toBeNull();
      });
    });
  });
});
