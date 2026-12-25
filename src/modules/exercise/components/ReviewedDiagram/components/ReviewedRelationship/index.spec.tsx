import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Cardinality } from 'modules/api/constants';
import ReviewedRelationship from '.';

describe('<ReviewedRelationship />', () => {
  describe.each`
    condition          | cardinality             | written
    ${'a cardinality'} | ${Cardinality.OneToOne} | ${'guestหนึ่งต่อหนึ่งstay'}
    ${'none'}          | ${''}                   | ${'gueststay'}
  `('$condition', ({ cardinality, written }) => {
    describe('display', () => {
      it('should write the relationship', () => {
        render(
          <ReviewedRelationship
            relationship={{ from: 'guest', to: 'stay', cardinality }}
          />,
        );

        expect(screen.getByRole('listitem').textContent).toBe(written);
      });
    });
  });
});
