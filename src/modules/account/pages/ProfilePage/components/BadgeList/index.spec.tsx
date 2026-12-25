import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<BadgeList />', async () => {
  const { default: BadgeList } = await import('.');

  const title = () => screen.getByRole('heading', { level: 2 }).textContent;

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name each badge', () => {
        render(
          <BadgeList
            badges={[
              { examId: 'design-exam', name: 'Designer' },
              { examId: 'er-exam', name: 'Modeler' },
            ]}
          />,
        );

        expect(title()).toBe('เหรียญตรา');
        expect(
          screen.getAllByRole('listitem').map((item) => item.textContent),
        ).toEqual(['Designer', 'Modeler']);
      });
    });
  });

  describe('there is no badge', () => {
    describe('display', () => {
      it('should say what earns one', () => {
        render(<BadgeList badges={[]} />);

        expect(title()).toBe('เหรียญตรา');
        expect(screen.getByText('ยังไม่มีเหรียญตรา')).toBeDefined();
        expect(
          screen.getByText(
            'เหรียญตราได้จากการผ่านแบบทดสอบท้ายหัวข้อและแบบทดสอบท้ายคอร์ส',
          ),
        ).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
      });
    });
  });
});
