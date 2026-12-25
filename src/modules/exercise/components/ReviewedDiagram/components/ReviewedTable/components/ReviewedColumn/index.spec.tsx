import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ReviewedColumn from '.';

describe('<ReviewedColumn />', () => {
  describe.each`
    condition      | isPrimaryKey | isForeignKey | written
    ${'no key'}    | ${false}     | ${false}     | ${'stay_id'}
    ${'one key'}   | ${false}     | ${true}      | ${'stay_idFK'}
    ${'both keys'} | ${true}      | ${true}      | ${'stay_idPKFK'}
  `('$condition', ({ isPrimaryKey, isForeignKey, written }) => {
    describe('display', () => {
      it('should write the column with its marks, primary key first', () => {
        render(
          <ReviewedColumn
            column={{ name: 'stay_id', isPrimaryKey, isForeignKey }}
          />,
        );

        expect(screen.getByRole('listitem').textContent).toBe(written);
      });
    });
  });
});
