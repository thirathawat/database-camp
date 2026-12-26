import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  ContentCollection,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';
import type { CreationSectionProps } from './types';

describe('<CreationSection />', async () => {
  const { default: CreationSection } = await import('.');

  const section = (props: Partial<CreationSectionProps>) => (
    <CreationSection
      collection={ContentCollection.Lessons}
      label="สร้างแบบร่าง"
      isSending={false}
      {...props}
    />
  );
  const renderSection = (props: Partial<CreationSectionProps> = {}) => {
    const { rerender } = render(section(props));
    return (next: Partial<CreationSectionProps>) => rerender(section(next));
  };
  const button = () => screen.getByRole('button');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer to create', () => {
        renderSection();

        expect(button().textContent).toBe('สร้างแบบร่าง');
        expect(button().getAttribute('type')).toBe('submit');
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });
  });

  describe('it is being created', () => {
    describe('display', () => {
      it('should say so on the button', () => {
        renderSection({ isSending: true });

        expect(button().textContent).toBe('กำลังสร้าง');
      });
    });
  });

  describe('creating failed', () => {
    describe('display', () => {
      it('should offer to try again when the outcome is not known', () => {
        renderSection({ problem: { code: LocalProblemCode.NoReply } });

        expect(screen.getByRole('alert').textContent).toBe(
          'ยืนยันไม่ได้ว่าสร้างบทเรียนนี้แล้วหรือยัง ลองอีกครั้งได้ ระบบจะตรวจก่อนสร้าง',
        );
        expect(button().textContent).toBe('ลองอีกครั้ง');
      });

      it('should explain a refusal', () => {
        renderSection({ problem: { code: RefusalCode.TooLarge } });

        expect(screen.getByRole('alert').textContent).toBe(
          'ข้อความยาวเกินกว่าที่ระบบรับได้',
        );
        expect(button().textContent).toBe('สร้างแบบร่าง');
      });

      it('should keep the button in view, which the message pushed down', () => {
        const rerender = renderSection();
        const scrollSpy = vi.spyOn(button(), 'scrollIntoView');

        rerender({ problem: { code: RefusalCode.TooLarge } });

        expect(scrollSpy).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
      });
    });
  });
});
