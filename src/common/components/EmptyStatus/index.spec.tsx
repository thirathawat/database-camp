import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { CharacterProps } from 'common/components/Character/types';

describe('<EmptyStatus />', async () => {
  const CharacterSpy = vi.fn<(props: CharacterProps) => ReactNode>(() => null);
  vi.doMock('common/components/Character', () => ({ default: CharacterSpy }));

  const { default: EmptyStatus } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show its words beside the smiling character', () => {
        render(<EmptyStatus>ยังไม่มีบทเรียน</EmptyStatus>);

        expect(screen.getByText('ยังไม่มีบทเรียน')).toBeDefined();
        expect(CharacterSpy.mock.lastCall?.[0].mood).toBe('smile');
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
