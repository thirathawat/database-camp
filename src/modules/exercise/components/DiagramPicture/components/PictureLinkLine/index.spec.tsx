import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PictureLinkLine from '.';

describe('<PictureLinkLine />', () => {
  describe('normal behavior', () => {
    describe('display', () => {
      it('should draw the line with a mark at each end', () => {
        const { container } = render(
          <svg>
            <PictureLinkLine
              points={[
                [0, 5],
                [40, 5],
              ]}
              ends={[
                { x: 0, y: 5, angle: 0, isMany: false },
                { x: 40, y: 5, angle: 180, isMany: true },
              ]}
            />
          </svg>,
        );

        expect(
          container.querySelector('polyline')?.getAttribute('points'),
        ).toBe('0,5 40,5');
        expect(
          [...container.querySelectorAll('path')].map((path) =>
            path.getAttribute('transform'),
          ),
        ).toEqual(['translate(0 5) rotate(0)', 'translate(40 5) rotate(180)']);
        // A bar for one and a crow's foot for many.
        expect(
          [...container.querySelectorAll('path')].map((path) =>
            path.getAttribute('d'),
          ),
        ).toEqual(['M12 -8V8', 'M14 0L0 -7M14 0L0 7']);
      });
    });
  });
});
