import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import { AnswerStatus } from 'modules/exercise/constants';
import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';
import type { QuestionStepProps } from './types';

describe('<QuestionStep />', async () => {
  const { default: QuestionStep } = await import('.');

  const onAnswerChangeSpy = vi.fn();
  const onOpenQuestionSpy = vi.fn();
  const onReviewSpy = vi.fn();

  const checked: CheckedQuestion = {
    question: {
      id: 'terms',
      story: 'A hotel.',
      prompt: 'Pair the *words*.',
      exercise: {
        kind: ExerciseKind.Matching,
        lefts: ['Attribute'],
        rights: ['Column', 'Table'],
      },
    },
    number: 2,
    answer: {
      kind: ExerciseKind.Matching,
      pairs: [{ left: 'Attribute', right: '' }],
    },
    status: AnswerStatus.Unanswered,
    problem: { control: 'item-0', message: 'ยังไม่ได้เลือก' },
  };

  const refused: CheckedQuestion = {
    ...checked,
    status: AnswerStatus.Unfit,
    problem: { control: 'item-0', message: 'มีคำตอบซ้ำ' },
  };

  const step = (props: Partial<QuestionStepProps> = {}) => (
    <QuestionStep
      checked={checked}
      questionCount={5}
      previousId="entity"
      nextId="next"
      shouldFocus={false}
      isDisabled={false}
      onAnswerChange={onAnswerChangeSpy}
      onOpenQuestion={onOpenQuestionSpy}
      onReview={onReviewSpy}
      {...props}
    />
  );
  const renderStep = (props: Partial<QuestionStepProps> = {}) =>
    render(step(props));
  const heading = () => screen.getByRole('heading', { level: 2 });
  const list = () => screen.getByRole('combobox', { name: /Attribute/ });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should put the story before the question and the exercise', () => {
        renderStep();

        expect(heading().textContent).toBe('ข้อที่ 2 จาก 5');
        const story = screen.getByRole('region', { name: 'เรื่องราว' });
        const prompt = screen.getByText('words');
        expect(story.textContent).toBe('A hotel.');
        expect(story.getAttribute('tabindex')).toBe('0');
        expect(story.compareDocumentPosition(prompt)).toBe(
          Node.DOCUMENT_POSITION_FOLLOWING,
        );
        expect(screen.queryByText('ยังไม่ได้เลือก')).toBeNull();
        expect(document.activeElement).toBe(document.body);
      });
    });

    describe('event', () => {
      it('should report the answer', async () => {
        renderStep();

        await userEvent.selectOptions(list(), 'Column');

        expect(onAnswerChangeSpy).toHaveBeenCalledExactlyOnceWith({
          kind: ExerciseKind.Matching,
          pairs: [{ left: 'Attribute', right: 'Column' }],
        });
      });

      it('should lead to the neighbors of the question and the review', async () => {
        renderStep();
        const press = (name: string) =>
          userEvent.click(screen.getByRole('button', { name }));

        await press('ข้อก่อนหน้า');
        await press('ข้อถัดไป');
        await press('ไปหน้าตรวจคำตอบ');

        expect(onOpenQuestionSpy.mock.calls).toEqual([['entity'], ['next']]);
        expect(onReviewSpy).toHaveBeenCalledOnce();
      });

      it('should open the story again from below the question', async () => {
        renderStep();

        await userEvent.click(
          screen.getByRole('button', { name: 'ดูเรื่องราวอีกครั้ง' }),
        );

        expect(
          within(screen.getByRole('dialog')).getByText('A hotel.'),
        ).toBeDefined();
      });
    });
  });

  describe('learner moved here', () => {
    describe('display', () => {
      it('should move the focus to the number of the question', () => {
        renderStep({ shouldFocus: true });

        expect(document.activeElement).toBe(heading());
        expect(heading().getAttribute('tabindex')).toBe('-1');
      });

      it('should bring the number of the question into view', () => {
        const scrollSpy = vi.spyOn(
          HTMLHeadingElement.prototype,
          'scrollIntoView',
        );

        renderStep({ shouldFocus: true });

        expect(scrollSpy.mock.contexts).toEqual([heading()]);
      });
    });
  });

  describe('the focus is elsewhere when the question arrives', () => {
    afterEach(() => document.body.replaceChildren());

    /** Puts the focus on an element before the question is there. */
    const focusNew = (tag: 'a' | 'main') => {
      const element = document.body.appendChild(document.createElement(tag));
      element.tabIndex = 0;
      element.focus();
      return element;
    };

    describe.each([
      { name: 'its number', entry: checked, target: heading },
      { name: 'a refused part', entry: refused, target: list },
    ])('$name would take it', ({ entry, target }) => {
      describe('display', () => {
        it('should leave a learner who moved on where they are', () => {
          const link = focusNew('a');

          renderStep({ checked: entry, shouldFocus: true });

          expect(document.activeElement).toBe(link);
        });

        it('should take it from the part of the page that holds it', () => {
          const main = focusNew('main');

          render(step({ checked: entry, shouldFocus: true }), {
            container: main,
          });

          expect(document.activeElement).toBe(target());
        });
      });
    });
  });

  describe('answer would be refused', () => {
    describe('display', () => {
      it('should name the problem', () => {
        renderStep({ checked: refused });

        expect(screen.getByRole('status').textContent).toBe('มีคำตอบซ้ำ');
      });

      it('should fill a region that was there before, to be announced', () => {
        const { rerender } = renderStep();
        const region = screen.getByRole('status');
        expect(region.textContent).toBe('');

        rerender(step({ checked: refused }));

        expect(screen.getByRole('status')).toBe(region);
        expect(region.textContent).toBe('มีคำตอบซ้ำ');
      });

      it('should move the focus to the part when moved here', () => {
        renderStep({ checked: refused, shouldFocus: true });

        expect(document.activeElement).toBe(list());
      });
    });
  });

  describe('question has no story', () => {
    describe('display', () => {
      it('should have no story to read', () => {
        renderStep({
          checked: {
            ...checked,
            question: { ...checked.question, story: '' },
          },
        });

        expect(screen.queryByRole('region')).toBeNull();
        expect(
          screen.queryByRole('button', { name: 'ดูเรื่องราวอีกครั้ง' }),
        ).toBeNull();
      });
    });
  });

  describe('exam is being sent', () => {
    describe('display', () => {
      it('should keep the answer from changing', () => {
        renderStep({ isDisabled: true });

        expect(screen.getByRole('group').hasAttribute('disabled')).toBe(true);
      });
    });
  });
});
