import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Attempt } from 'modules/api/types';

describe('<WrongQuestions />', async () => {
  const { default: WrongQuestions } = await import('.');

  const question = (id: string, isCorrect: boolean) => ({
    id,
    story: '',
    prompt: id,
    isCorrect,
  });
  const attempt = (questions: Attempt['questions']) =>
    ({ questions }) as Attempt;

  describe('some answers are wrong', () => {
    describe('display', () => {
      it('should list them by their place in the exam', () => {
        render(
          <WrongQuestions
            attempt={attempt([
              question('a', true),
              question('b', false),
              question('c', false),
            ])}
          />,
        );

        expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
          'ข้อที่ตอบผิด',
        );
        expect(
          screen.getAllByRole('listitem').map((item) => item.textContent),
        ).toEqual(['ข้อที่ 2b', 'ข้อที่ 3c']);
      });
    });
  });

  describe('every answer is right', () => {
    describe('display', () => {
      it('should say so', () => {
        render(<WrongQuestions attempt={attempt([question('a', true)])} />);

        expect(screen.getByText('ตอบถูกทุกข้อ')).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
      });
    });
  });
});
