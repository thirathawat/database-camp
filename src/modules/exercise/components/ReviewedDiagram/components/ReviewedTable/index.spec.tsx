import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ReviewedTable from '.';

describe('<ReviewedTable />', () => {
  describe('normal behavior', () => {
    describe('display', () => {
      it('should write the name and the columns with their marks', () => {
        render(
          <ReviewedTable
            table={{
              name: 'stay',
              columns: [
                { name: 'stay_id', isPrimaryKey: true, isForeignKey: false },
                { name: 'guest_id', isPrimaryKey: false, isForeignKey: true },
              ],
            }}
          />,
        );

        expect(screen.getByRole('heading').textContent).toBe('stay');
        expect(
          screen.getAllByRole('listitem').map((item) => item.textContent),
        ).toEqual(['stay_idPK', 'guest_idFK']);
      });
    });
  });
});
