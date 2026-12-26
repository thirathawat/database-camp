import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { LessonActivity } from 'modules/admin/types';
import createExercise from 'modules/admin/utils/createExercise';
import { ExerciseKind } from 'modules/api/constants';

describe('<PeerReviewFields />', async () => {
  const onChangeSpy = vi.fn();

  vi.doMock('modules/exercise/components/DiagramPicture', () => ({
    default: () => null,
  }));

  const { default: PeerReviewFields } = await import('.');

  const exercise = createExercise(ExerciseKind.PeerReview);
  const activity = (id: string, kind: ExerciseKind | null): LessonActivity => ({
    id,
    title: id === 'untitled' ? '' : `วาด ${id}`,
    story: '',
    prompt: '',
    points: 10,
    exercise: kind && createExercise(kind),
    hints: [],
  });
  const renderFields = ({
    diagramActivityId = '',
    earlierActivities = [
      activity('match', ExerciseKind.Matching),
      activity('hotel', ExerciseKind.Diagram),
      activity('new', null),
      activity('untitled', ExerciseKind.Diagram),
    ],
  } = {}) =>
    render(
      <PeerReviewFields
        path="exercise"
        value={{ ...exercise, diagramActivityId }}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
        earlierActivities={earlierActivities}
      />,
    );
  const select = () =>
    screen.getByRole<HTMLSelectElement>('combobox', {
      name: 'แผนภาพที่ใช้เป็นเฉลย',
    });
  const options = () =>
    [...select().options].map(({ textContent }) => textContent);

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer the diagrams of earlier activities by their place', () => {
        renderFields({ diagramActivityId: 'hotel' });

        expect(options()).toEqual([
          'กิจกรรมที่ 2: วาด hotel',
          'กิจกรรมที่ 4: กิจกรรมที่ยังไม่มีชื่อ',
        ]);
        expect(select().value).toBe('hotel');
      });

      it.each(['diagramActivityId', 'samples', 'samples[0].diagram.tables'])(
        'should show what is wrong with %s',
        (path) => {
          renderFields();

          expect(screen.getByText(`ผิดที่ exercise.${path}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it('should report the chosen activity', async () => {
        renderFields();

        await userEvent.selectOptions(select(), 'hotel');

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...exercise,
          diagramActivityId: 'hotel',
        });
      });

      it('should add a sample with an ID of its own', async () => {
        renderFields();

        await userEvent.click(
          screen.getByRole('button', { name: 'เพิ่มตัวอย่าง' }),
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...exercise,
          samples: [
            exercise.samples[0],
            {
              ...exercise.samples[0],
              id: expect.stringMatching(/^[0-9a-f]{32}$/) as string,
            },
          ],
        });
      });
    });
  });

  describe('chosen activity is not an earlier diagram', () => {
    describe('display', () => {
      it.each(['', 'match', 'gone'])(
        'should ask for one instead of "%s"',
        (id) => {
          renderFields({ diagramActivityId: id });

          expect(select().selectedOptions[0]?.textContent).toBe('เลือกกิจกรรม');
        },
      );
    });
  });

  describe('no earlier activity has a diagram', () => {
    describe('display', () => {
      it('should say what to do first', () => {
        renderFields({ earlierActivities: [] });

        expect(screen.getByText(/^ยังไม่มีกิจกรรมแผนภาพก่อนกิจกรรมนี้/)).toBeDefined();
      });
    });
  });
});
