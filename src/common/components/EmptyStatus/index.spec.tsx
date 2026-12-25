import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import characterStyles from 'common/components/Character/styles.module.css';

describe('<EmptyStatus />', async () => {
  const { default: EmptyStatus } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show its words beside the smiling character', () => {
        const { container } = render(<EmptyStatus>ยังไม่มีบทเรียน</EmptyStatus>);

        expect(screen.getByText('ยังไม่มีบทเรียน')).toBeDefined();
        expect(
          container.getElementsByClassName(characterStyles.smile as string),
        ).toHaveLength(1);
      });
    });
  });

  describe('class name is given', () => {
    describe('display', () => {
      it('should keep it on the status', () => {
        const { container } = render(
          <EmptyStatus className="extra">ยังไม่มีบทเรียน</EmptyStatus>,
        );

        expect(container.firstElementChild?.classList).toContain('extra');
      });
    });
  });
});
