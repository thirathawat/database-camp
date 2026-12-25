import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<TopicExamLink />', async () => {
  const { default: TopicExamLink } = await import('.');

  describe.each`
    isPassed | state
    ${true}  | ${'ผ่านแล้ว'}
    ${false} | ${'ยังไม่ผ่าน'}
  `('exam passed = $isPassed', ({ isPassed, state }) => {
    describe('display', () => {
      it('should name the topic and the state', () => {
        render(
          <MemoryRouter>
            <TopicExamLink
              exam={{ id: 'design-exam', isPassed }}
              topicTitle="ออกแบบ"
            />
          </MemoryRouter>,
        );

        const link = screen.getByRole('link', {
          name: `แบบทดสอบท้ายหัวข้อ ออกแบบ ${state}`,
        });
        expect(link.getAttribute('href')).toBe('/exams/design-exam');
      });
    });
  });
});
