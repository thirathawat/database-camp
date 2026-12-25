import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';

describe('<DiagramField />', async () => {
  const DiagramPictureSpy = vi.fn(() => null);
  vi.doMock('modules/exercise/components/DiagramPicture', () => ({
    default: DiagramPictureSpy,
  }));

  const { default: DiagramField } = await import('.');

  const onAnswerChangeSpy = vi.fn();
  const diagram = { tables: [], relationships: [] };

  beforeEach(() => {
    DiagramPictureSpy.mockClear();
  });

  describe('gaps are not shown', () => {
    describe('event', () => {
      it('should report the diagram with the added table and draw it', async () => {
        const user = userEvent.setup();
        render(
          <DiagramField
            id="q1"
            exercise={{
              kind: ExerciseKind.Diagram,
              start: diagram,
              tables: [],
              columns: [],
              showsGaps: false,
            }}
            answer={{ kind: ExerciseKind.Diagram, diagram }}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        await user.click(screen.getByRole('button', { name: 'เพิ่มตาราง' }));

        expect(onAnswerChangeSpy).toHaveBeenCalledExactlyOnceWith({
          kind: ExerciseKind.Diagram,
          diagram: {
            tables: [{ name: '', columns: [] }],
            relationships: [],
          },
        });
        expect(DiagramPictureSpy).toHaveBeenCalledWith({ diagram }, undefined);
      });
    });
  });
});
