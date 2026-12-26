import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<AdminsOnlyPage />', async () => {
  const { default: AdminsOnlyPage } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say who the page is for, what to do and where to go', () => {
        render(<AdminsOnlyPage />, { wrapper: MemoryRouter });

        expect(
          screen.getByRole('heading', { level: 1, name: 'หน้านี้สำหรับผู้ดูแล' }),
        ).toBeDefined();
        expect(
          screen.getByText('ถ้าเพิ่งได้เป็นผู้ดูแล ให้โหลดหน้านี้อีกครั้ง'),
        ).toBeDefined();
        expect(
          screen
            .getByRole('link', { name: 'ไปที่คอร์สเรียน' })
            .getAttribute('href'),
        ).toBe('/course');
      });
    });
  });
});
