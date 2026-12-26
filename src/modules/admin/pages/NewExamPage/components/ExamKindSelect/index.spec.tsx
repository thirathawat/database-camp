import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExamKind } from 'modules/api/constants';

describe('<ExamKindSelect />', async () => {
  const onChangeSpy = vi.fn();

  const { default: ExamKindSelect } = await import('.');

  const renderSelect = (value: string) =>
    render(<ExamKindSelect name="kind" value={value} onChange={onChangeSpy} />);
  const options = () =>
    screen.getAllByRole('option').map((option) => option.textContent);

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer the kinds in the order in which learners meet them', () => {
        renderSelect(ExamKind.Topic);

        expect(options()).toEqual([
          'แบบทดสอบก่อนเรียน',
          'แบบทดสอบท้ายหัวข้อ',
          'แบบทดสอบท้ายคอร์ส',
        ]);
      });
    });

    describe('event', () => {
      it('should report the kind that is chosen', async () => {
        renderSelect(ExamKind.Topic);

        await userEvent.selectOptions(
          screen.getByRole('combobox', { name: 'ชนิดของแบบทดสอบ' }),
          ExamKind.Final,
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(ExamKind.Final);
      });
    });
  });

  describe('nothing is chosen', () => {
    describe('display', () => {
      it('should ask for a kind', () => {
        renderSelect('');

        expect(options()[0]).toBe('เลือกชนิด');
      });
    });
  });
});
