import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Cardinality } from 'modules/api/constants';

describe('<ReviewedDiagram />', async () => {
  const DiagramPictureSpy = vi.fn(() => null);
  vi.doMock('modules/exercise/components/DiagramPicture', () => ({
    default: DiagramPictureSpy,
  }));

  const { default: ReviewedDiagram } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should write the diagram out without any control', () => {
        const diagram = {
          tables: [
            {
              name: 'stay',
              columns: [
                { name: 'guest_id', isPrimaryKey: true, isForeignKey: true },
              ],
            },
          ],
          relationships: [
            { from: 'stay', to: 'stay', cardinality: Cardinality.ManyToMany },
          ],
        };

        render(<ReviewedDiagram diagram={diagram} />);

        expect(
          screen.getAllByRole('listitem').map((item) => item.textContent),
        ).toEqual(['guest_idPKFK', 'stayหลายต่อหลายstay']);
        expect(screen.queryAllByRole('checkbox')).toEqual([]);
        expect(DiagramPictureSpy).toHaveBeenCalledWith({ diagram }, undefined);
      });
    });
  });
});
