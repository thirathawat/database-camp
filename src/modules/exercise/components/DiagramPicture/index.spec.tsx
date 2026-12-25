import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Cardinality } from 'modules/api/constants';
import type { Diagram } from 'modules/api/types';

describe('<DiagramPicture />', async () => {
  const useElementWidthSpy = vi.fn(() => ({
    ref: { current: null },
    width: 0,
  }));
  vi.doMock('./hooks/useElementWidth', () => ({
    default: useElementWidthSpy,
  }));

  const { default: DiagramPicture } = await import('.');

  const diagram: Diagram = {
    tables: [
      { name: 'guest', columns: [] },
      { name: 'stay', columns: [] },
    ],
    relationships: [
      { from: 'guest', to: 'stay', cardinality: Cardinality.OneToMany },
    ],
  };
  const widthIs = (width: number) =>
    useElementWidthSpy.mockReturnValue({ ref: { current: null }, width });

  beforeEach(() => {
    widthIs(600);
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should draw the tables and lines, hidden from screen readers', () => {
        const { container } = render(<DiagramPicture diagram={diagram} />);

        expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe(
          'true',
        );
        expect(container.querySelectorAll('rect')).toHaveLength(2);
        expect(container.querySelectorAll('polyline')).toHaveLength(1);
        expect(container.querySelectorAll('path')).toHaveLength(2);
        expect(
          [...container.querySelectorAll('tspan')].map((t) => t.textContent),
        ).toEqual(['guest', 'stay']);
      });
    });
  });

  describe.each`
    condition         | width  | tables
    ${'no width yet'} | ${0}   | ${diagram.tables}
    ${'no table'}     | ${600} | ${[]}
  `('$condition', ({ width, tables }) => {
    describe('display', () => {
      it('should draw nothing', () => {
        widthIs(width);

        const { container } = render(
          <DiagramPicture diagram={{ tables, relationships: [] }} />,
        );

        expect(container.querySelector('svg')).toBeNull();
      });
    });
  });
});
