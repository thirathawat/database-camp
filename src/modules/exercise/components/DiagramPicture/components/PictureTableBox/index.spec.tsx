import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PictureTableBox from '.';

describe('<PictureTableBox />', () => {
  describe('name in two lines', () => {
    describe('display', () => {
      it('should write the lines around the middle of the box', () => {
        const { container } = render(
          <svg>
            <PictureTableBox
              x={10}
              y={20}
              width={100}
              height={72}
              lines={['room_', 'log']}
            />
          </svg>,
        );

        const lines = [...container.querySelectorAll('tspan')];
        expect(lines.map((line) => line.getAttribute('y'))).toEqual([
          '45',
          '67',
        ]);
        expect(lines.map((line) => line.getAttribute('x'))).toEqual([
          '60',
          '60',
        ]);
      });
    });
  });
});
