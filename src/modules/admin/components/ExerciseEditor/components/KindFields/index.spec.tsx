import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { AuthoredExercise } from 'modules/admin/types';
import createExercise from 'modules/admin/utils/createExercise';
import { ExerciseKind } from 'modules/api/constants';

describe('<KindFields />', async () => {
  const { default: KindFields } = await import('.');

  const renderFields = (value: AuthoredExercise) =>
    render(
      <KindFields
        path="exercise"
        value={value}
        onChange={vi.fn()}
        errorOf={() => undefined}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each([
        [ExerciseKind.MultipleChoice, 'เพิ่มตัวเลือก'],
        [ExerciseKind.Matching, 'เพิ่มคู่'],
        [ExerciseKind.Completion, 'เพิ่มช่องว่าง'],
        [ExerciseKind.Grouping, 'เพิ่มกลุ่ม'],
      ] as const)('should show the fields of %s', (kind, name) => {
        renderFields(createExercise(kind));

        expect(screen.getByRole('button', { name })).toBeDefined();
      });
    });
  });

  describe('kind has no fields here', () => {
    describe('display', () => {
      it('should say so', () => {
        renderFields({
          kind: ExerciseKind.PeerReview,
          diagramActivityId: 'draw',
          samples: [],
        });

        expect(
          screen.getByText('ยังแก้แบบฝึกหัดชนิดนี้ที่นี่ไม่ได้ เนื้อหาเดิมยังอยู่ครบ'),
        ).toBeDefined();
      });
    });
  });
});
