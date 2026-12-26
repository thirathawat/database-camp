import { fireEvent, render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import resultStyles from 'common/components/ResultPanel/styles.module.css';

describe('<TrialExercise />', async () => {
  const { default: TrialExercise } = await import('.');

  const TITLE = 'คอลัมน์ไหนเหมาะเป็น Primary key ของตารางแขกโรงแรม';
  const check = () => screen.getByRole('button', { name: 'ตรวจคำตอบ' });
  const option = (name: string) =>
    screen.getByRole<HTMLInputElement>('radio', { name });
  const result = () => screen.getByRole('status');
  const resultKind = () =>
    ['right', 'wrong', 'ungraded'].find((kind) =>
      result().firstElementChild?.classList.contains(
        resultStyles[kind] as string,
      ),
    );
  const answerWith = async (user: UserEvent, name: string) => {
    await user.click(option(name));
    await user.click(check());
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should ask a question that says nothing is kept or earned', () => {
        render(<TrialExercise />);

        expect(screen.getByRole('region', { name: TITLE })).toBeDefined();
        expect(
          screen.getByText('ลองทำข้อนี้ดู ไม่ต้องสมัคร คำตอบไม่ถูกบันทึกและไม่ได้แต้ม'),
        ).toBeDefined();
        expect(result().textContent).toBe('');
        expect(check().getAttribute('type')).toBe('submit');
        expect(check().className).not.toContain('nextStep');
      });

      it('should offer three columns of which one is chosen', () => {
        render(<TrialExercise />);

        const columns = screen.getAllByRole<HTMLInputElement>('radio');
        expect(columns.map((column) => [column.value, column.checked])).toEqual(
          [
            ['first_name', false],
            ['guest_id', false],
            ['phone', false],
          ],
        );
        expect(screen.queryByRole('checkbox')).toBeNull();
        expect(option('guest_id')).toBe(columns[1]);
      });
    });
  });

  describe.each`
    chosen
    ${'first_name'}
    ${'phone'}
  `('chosen = $chosen', ({ chosen }) => {
    describe('event', () => {
      it('should say it is wrong and keep the focus on the button', async () => {
        const user = userEvent.setup();
        const fetchSpy = vi.fn();
        vi.stubGlobal('fetch', fetchSpy);
        render(<TrialExercise />);

        await answerWith(user, chosen);

        expect(result().textContent).toBe('ยังไม่ถูก ลองเลือกใหม่แล้วตรวจอีกครั้ง');
        expect(resultKind()).toBe('wrong');
        expect(document.activeElement).toBe(check());
        expect(option(chosen).checked).toBe(true);
        expect(fetchSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('chosen = guest_id', () => {
    describe('event', () => {
      it('should say it is right and move the focus to the result', async () => {
        const user = userEvent.setup();
        const fetchSpy = vi.fn();
        vi.stubGlobal('fetch', fetchSpy);
        render(<TrialExercise />);

        await answerWith(user, 'guest_id');

        expect(result().textContent).toBe('ถูกต้อง');
        expect(resultKind()).toBe('right');
        expect(document.activeElement).toBe(result().firstElementChild);
        expect(fetchSpy).not.toHaveBeenCalled();
      });

      it('should bring the result into view', async () => {
        const scrollSpy = vi.spyOn(
          HTMLParagraphElement.prototype,
          'scrollIntoView',
        );
        const user = userEvent.setup();
        render(<TrialExercise />);

        await answerWith(user, 'guest_id');

        expect(scrollSpy.mock.contexts).toEqual([result().firstElementChild]);
      });
    });
  });

  describe('right answer is checked again', () => {
    describe('event', () => {
      it('should move the focus to the result again', async () => {
        const user = userEvent.setup();
        render(<TrialExercise />);
        await answerWith(user, 'guest_id');

        await user.click(check());

        expect(document.activeElement).toBe(result().firstElementChild);
      });
    });
  });

  describe('form is submitted', () => {
    describe('event', () => {
      it('should keep the browser from sending it and loading the page', () => {
        render(<TrialExercise />);

        expect(fireEvent.submit(check())).toBe(false);
      });
    });
  });

  describe('answer changes after a result', () => {
    describe('event', () => {
      it('should take the result back', async () => {
        const user = userEvent.setup();
        render(<TrialExercise />);
        await answerWith(user, 'phone');

        await user.click(option('guest_id'));

        expect(result().textContent).toBe('');
      });
    });
  });

  describe('nothing is chosen', () => {
    describe('event', () => {
      it('should name what is empty and move to it without grading', async () => {
        const user = userEvent.setup();
        render(<TrialExercise />);

        await user.click(check());

        expect(result().textContent).toBe('ยังไม่ได้เลือกคำตอบ');
        expect(resultKind()).toBe('ungraded');
        expect(document.activeElement).toBe(option('first_name'));
      });
    });
  });
});
