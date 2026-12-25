import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { QuestionNavigationProps } from './types';

describe('<QuestionNavigation />', async () => {
  const { default: QuestionNavigation } = await import('.');

  const onOpenQuestionSpy = vi.fn();
  const onReviewSpy = vi.fn();

  const renderNavigation = (
    ids: Pick<QuestionNavigationProps, 'previousId' | 'nextId'>,
  ) =>
    render(
      <QuestionNavigation
        {...ids}
        onOpenQuestion={onOpenQuestionSpy}
        onReview={onReviewSpy}
      />,
    );
  const buttons = () =>
    screen.getAllByRole('button').map((button) => button.textContent);
  const orange = () =>
    screen
      .getAllByRole('button')
      .filter((button) => button.className.includes('nextStep'))
      .map((button) => button.textContent);
  const press = (name: string) =>
    userEvent.click(screen.getByRole('button', { name }));

  describe('normal behavior', () => {
    describe('display', () => {
      it('should make the next question the orange step', () => {
        renderNavigation({ previousId: 'a', nextId: 'c' });

        expect(buttons()).toEqual(['ข้อก่อนหน้า', 'ข้อถัดไป', 'ไปหน้าตรวจคำตอบ']);
        expect(orange()).toEqual(['ข้อถัดไป']);
      });
    });

    describe('event', () => {
      it('should open the neighbors and the review', async () => {
        renderNavigation({ previousId: 'a', nextId: 'c' });

        await press('ข้อก่อนหน้า');
        await press('ข้อถัดไป');
        await press('ไปหน้าตรวจคำตอบ');

        expect(onOpenQuestionSpy.mock.calls).toEqual([['a'], ['c']]);
        expect(onReviewSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('first question', () => {
    describe('display', () => {
      it('should have nothing before it', () => {
        renderNavigation({ nextId: 'b' });

        expect(buttons()).toEqual(['ข้อถัดไป', 'ไปหน้าตรวจคำตอบ']);
      });
    });
  });

  describe('last question', () => {
    describe('event', () => {
      it('should make the review the orange step', async () => {
        renderNavigation({ previousId: 'a' });

        await press('ตรวจคำตอบ');

        expect(buttons()).toEqual(['ข้อก่อนหน้า', 'ตรวจคำตอบ']);
        expect(orange()).toEqual(['ตรวจคำตอบ']);
        expect(onReviewSpy).toHaveBeenCalledOnce();
      });
    });
  });
});
