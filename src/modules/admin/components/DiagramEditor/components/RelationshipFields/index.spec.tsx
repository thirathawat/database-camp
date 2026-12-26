import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { RelationshipDraft } from 'modules/admin/components/DiagramEditor/types';

describe('<RelationshipFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: RelationshipFields } = await import('.');

  const relationship: RelationshipDraft = {
    id: 'r',
    from: 'a',
    to: 'b',
    cardinality: 'ONE_TO_MANY',
  };
  const renderFields = (
    part: Partial<RelationshipDraft> = {},
    { isGiven = true } = {},
  ) =>
    render(
      <RelationshipFields
        part={{ ...relationship, ...part }}
        path="relationships[0]"
        name="ความสัมพันธ์ที่ 1"
        tables={[
          {
            id: 'a',
            name: 'course',
            columns: [],
            given: { name: 'course', columns: [] },
          },
          {
            id: 'b',
            name: ' ',
            columns: [],
            given: isGiven ? { name: ' ', columns: [] } : undefined,
          },
        ]}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );
  const select = (name: string) =>
    screen.getByRole<HTMLSelectElement>('combobox', { name });
  const shown = (name: string) => select(name).selectedOptions[0]?.textContent;
  const GIVEN = 'แสดงความสัมพันธ์นี้ให้ผู้เรียน';

  describe('normal behavior', () => {
    describe('display', () => {
      it('should call a table without a name by its place', () => {
        renderFields();

        expect(shown('ตารางแรก')).toBe('course');
        expect(shown('ตารางที่สอง')).toBe('ตารางที่ 2');
        expect(shown('ชนิดความสัมพันธ์')).toBe('หนึ่งต่อหลาย (ตารางแรกเป็นฝั่งหนึ่ง)');
      });

      it.each(['from', 'cardinality', 'to'])(
        'should show what is wrong with %s',
        (field) => {
          renderFields();

          expect(
            screen.getByText(`ผิดที่ relationships[0].${field}`),
          ).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it.each([
        ['ตารางแรก', 'from', 'b', { from: 'b' }],
        [
          'ชนิดความสัมพันธ์',
          'cardinality',
          'ONE_TO_ONE',
          { cardinality: 'ONE_TO_ONE' },
        ],
        ['ตารางที่สอง', 'to', 'a', { to: 'a' }],
      ])('should report another "%s"', async (name, field, value, change) => {
        renderFields();
        expect(select(name).name).toBe(`relationships[0].${field}`);

        await userEvent.selectOptions(select(name), value);

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...relationship,
          ...change,
        });
      });

      it('should give it', async () => {
        renderFields();

        await userEvent.click(screen.getByRole('checkbox', { name: GIVEN }));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...relationship,
          given: { from: 'a', to: 'b', cardinality: 'ONE_TO_MANY' },
        });
      });
    });
  });

  describe('one of its tables is not given', () => {
    describe('display', () => {
      it('should not offer to give it', () => {
        renderFields({}, { isGiven: false });

        expect(screen.queryByRole('checkbox', { name: GIVEN })).toBeNull();
      });
    });
  });

  describe('a part is not known', () => {
    describe('display', () => {
      it('should never look as if it was chosen', () => {
        renderFields({ from: '', to: 'gone', cardinality: 'SEVERAL' });

        expect(shown('ตารางแรก')).toBe('เลือกตาราง');
        expect(shown('ตารางที่สอง')).toBe('เลือกตาราง');
        expect(shown('ชนิดความสัมพันธ์')).toBe('เลือกชนิดความสัมพันธ์');
      });
    });
  });
});
