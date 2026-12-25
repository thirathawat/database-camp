import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ExamKind } from 'modules/api/constants';
import type { ExamSummary } from 'modules/api/types';

describe('<ExamCard />', async () => {
  const { default: ExamCard } = await import('.');

  const exam: ExamSummary = {
    id: 'design-exam',
    kind: ExamKind.Topic,
    title: 'Design exam',
    questionCount: 2,
    isOpen: true,
    isPassed: false,
  };
  const renderCard = (overrides: Partial<ExamSummary> = {}) =>
    render(<ExamCard exam={{ ...exam, ...overrides }} />, {
      wrapper: MemoryRouter,
    });

  describe.each([
    { kind: ExamKind.Placement, label: 'แบบทดสอบก่อนเรียน' },
    { kind: ExamKind.Topic, label: 'แบบทดสอบท้ายหัวข้อ' },
    { kind: ExamKind.Final, label: 'แบบทดสอบท้ายคอร์ส' },
  ])('kind = $kind', ({ kind, label }) => {
    describe('display', () => {
      it('should say what kind of exam it is and how long', () => {
        renderCard({ kind });

        expect(screen.getByRole('heading', { level: 3 }).textContent).toBe(
          'Design exam',
        );
        expect(screen.getByText(label)).toBeDefined();
        expect(screen.getByText('2 ข้อ')).toBeDefined();
      });
    });
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to the exam by its name, without orange', () => {
        renderCard();

        const link = screen.getByRole('link', {
          name: 'ทำแบบทดสอบ Design exam',
        });
        expect(link.getAttribute('href')).toBe('/exams/design-exam');
        expect(link.className).not.toContain('nextStep');
        expect(screen.queryByText('ผ่านแล้ว')).toBeNull();
      });
    });
  });

  describe('it is passed', () => {
    describe('display', () => {
      it('should say so and offer another try', () => {
        renderCard({ isPassed: true });

        expect(screen.getByText('ผ่านแล้ว')).toBeDefined();
        expect(
          screen.getByRole('link', { name: 'ทำอีกครั้ง Design exam' }),
        ).toBeDefined();
      });
    });
  });
});
