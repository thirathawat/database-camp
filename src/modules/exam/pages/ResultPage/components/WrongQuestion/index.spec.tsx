import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<WrongQuestion />', async () => {
  const { default: WrongQuestion } = await import('.');

  const question = {
    id: 'terms',
    story: 'A **hotel**.',
    prompt: 'Pair the *words*.',
    isCorrect: false,
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the question under its number', () => {
        render(<WrongQuestion question={question} number={2} />);

        expect(screen.getByRole('heading', { level: 3 }).textContent).toBe(
          'ข้อที่ 2',
        );
        expect(screen.getByText('hotel').tagName).toBe('STRONG');
        expect(screen.getByText('words').tagName).toBe('EM');
      });
    });
  });

  describe('there is no story', () => {
    describe('display', () => {
      it('should show only the question', () => {
        render(
          <WrongQuestion question={{ ...question, story: '' }} number={2} />,
        );

        expect(screen.getByRole('listitem').textContent).toBe(
          'ข้อที่ 2Pair the words.',
        );
      });
    });
  });
});
