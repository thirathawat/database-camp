import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ExamKind } from 'modules/api/constants';
import type { ExamSummary } from 'modules/api/types';

describe('<BadgeShelf />', async () => {
  const { default: BadgeShelf } = await import('.');

  const summary = (
    id: string,
    overrides: Partial<ExamSummary> = {},
  ): ExamSummary => ({
    id,
    kind: ExamKind.Topic,
    title: id,
    badgeName: `${id} badge`,
    questionCount: 1,
    isOpen: true,
    isPassed: false,
    ...overrides,
  });
  const renderShelf = (exams: ExamSummary[]) =>
    render(<BadgeShelf exams={exams} learnerId="learner-1" />, {
      wrapper: MemoryRouter,
    });
  const toProfile = () =>
    screen
      .getByRole('link', { name: 'ดูเหรียญตราทั้งหมดที่โปรไฟล์' })
      .getAttribute('href');

  describe('some exams are passed', () => {
    describe('display', () => {
      it('should show their badges and lead to the profile', () => {
        renderShelf([
          summary('design', { isPassed: true }),
          summary('keys'),
          summary('placement', { badgeName: undefined, isPassed: true }),
        ]);

        expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
          'เหรียญตรา',
        );
        expect(
          screen.getAllByRole('listitem').map((item) => item.textContent),
        ).toEqual(['design badge']);
        expect(toProfile()).toBe('/learners/learner-1');
      });
    });
  });

  describe('no exam is passed', () => {
    describe('display', () => {
      it('should say what earns a badge', () => {
        renderShelf([summary('keys')]);

        expect(
          screen.getByText('ผ่านแบบทดสอบท้ายหัวข้อหรือท้ายคอร์สเพื่อรับเหรียญตรา'),
        ).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
        expect(toProfile()).toBe('/learners/learner-1');
      });
    });
  });
});
