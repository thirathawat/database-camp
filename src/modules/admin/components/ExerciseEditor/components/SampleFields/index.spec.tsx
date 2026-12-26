import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { DiagramPictureProps } from 'modules/exercise/components/DiagramPicture/types';

describe('<SampleFields />', async () => {
  const onChangeSpy = vi.fn();

  vi.doMock('modules/exercise/components/DiagramPicture', () => ({
    default: ({ diagram }: DiagramPictureProps) => (
      <output>{diagram.tables.map(({ name }) => name).join()}</output>
    ),
  }));

  const { default: SampleFields } = await import('.');

  const sample = {
    id: 'a',
    diagram: {
      note: 'drawn by hand',
      tables: [{ name: 'room', columns: [] }],
      relationships: [],
    },
  };

  const renderFields = (part = sample) =>
    render(
      <SampleFields
        part={part}
        path="samples[0]"
        name="ตัวอย่างที่ 1"
        onChange={onChangeSpy}
        errorOf={() => undefined}
      />,
    );
  const fold = () =>
    screen
      .getByText('ตารางและความสัมพันธ์ของตัวอย่างที่ 1')
      .closest<HTMLDetailsElement>('details');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should fold what is written and show its picture', () => {
        renderFields();

        expect(fold()?.open).toBe(false);
        expect(screen.getByRole('status').textContent).toBe('room');
      });
    });

    describe('event', () => {
      it('should report another diagram, in which nothing can be given', () => {
        renderFields();
        expect(screen.queryByRole('checkbox', { name: /แสดง/ })).toBeNull();
        const field = screen.getByRole<HTMLInputElement>('textbox', {
          name: 'ชื่อของตารางที่ 1',
        });
        expect(field.name).toBe('samples[0].diagram.tables[0].name');

        fireEvent.change(field, { target: { value: 'hotel' } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          id: 'a',
          diagram: {
            note: 'drawn by hand',
            tables: [{ name: 'hotel', columns: [] }],
            relationships: [],
          },
        });
      });
    });
  });

  describe('nothing is written yet', () => {
    describe('display', () => {
      it('should be unfolded', () => {
        renderFields({
          ...sample,
          diagram: {
            ...sample.diagram,
            tables: [{ name: '', columns: [] }],
            relationships: [],
          },
        });

        expect(fold()?.open).toBe(true);
      });
    });
  });
});
