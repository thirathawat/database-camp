import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { AuthoredExercise } from 'modules/admin/types';
import createExercise from 'modules/admin/utils/createExercise';
import { ExerciseKind } from 'modules/api/constants';

describe('<KindFields />', async () => {
  vi.doMock('modules/exercise/components/DiagramPicture', () => ({
    default: () => null,
  }));

  const { default: KindFields } = await import('.');

  const renderFields = (value: AuthoredExercise) =>
    render(
      <KindFields
        path="exercise"
        value={value}
        onChange={vi.fn()}
        errorOf={() => undefined}
        earlierActivities={[]}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each([
        [ExerciseKind.MultipleChoice, 'เพิ่มตัวเลือก'],
        [ExerciseKind.Matching, 'เพิ่มคู่'],
        [ExerciseKind.Completion, 'เพิ่มช่องว่าง'],
        [ExerciseKind.Grouping, 'เพิ่มกลุ่ม'],
        [ExerciseKind.FunctionalDependencies, 'เพิ่ม dependency'],
        [ExerciseKind.Diagram, 'เพิ่มตาราง'],
        [ExerciseKind.PeerReview, 'เพิ่มตัวอย่าง'],
      ] as const)('should show the fields of %s', (kind, name) => {
        renderFields(createExercise(kind));

        expect(screen.getByRole('button', { name })).toBeDefined();
      });
    });
  });
});
