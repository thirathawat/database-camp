import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<ScrollableTable />', async () => {
  const { default: ScrollableTable } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should put the table in a named area the keyboard can scroll', () => {
        render(
          <ScrollableTable>
            <tbody>
              <tr>
                <td>guest_id</td>
              </tr>
            </tbody>
          </ScrollableTable>,
        );

        const area = screen.getByRole('region', { name: 'ตาราง' });
        expect(area.getAttribute('tabindex')).toBe('0');
        expect(area.contains(screen.getByRole('table'))).toBe(true);
      });
    });
  });
});
