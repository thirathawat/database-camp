import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { AuthoredExercise, LessonActivity } from 'modules/admin/types';
import createExercise from 'modules/admin/utils/createExercise';
import { ExerciseKind } from 'modules/api/constants';
import type { ExerciseEditorProps } from './types';

describe('<ExerciseEditor />', async () => {
  const onChangeSpy = vi.fn();

  vi.doMock('modules/exercise/components/DiagramPicture', () => ({
    default: () => null,
  }));

  const { default: ExerciseEditor } = await import('.');

  const matching: AuthoredExercise = {
    kind: ExerciseKind.Matching,
    pairs: [{ left: 'Row', right: 'Tuple' }],
    decoys: [],
  };
  const earlierActivities: LessonActivity[] = [
    {
      id: 'hotel',
      title: 'โรงแรม',
      story: '',
      prompt: '',
      points: 10,
      exercise: createExercise(ExerciseKind.Diagram),
      hints: [],
    },
  ];
  const renderEditor = (
    value: AuthoredExercise | null,
    props: Partial<ExerciseEditorProps> = { earlierActivities },
  ) =>
    render(
      <ExerciseEditor
        path="activities[0].exercise"
        value={value}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
        {...props}
      />,
    );
  const select = () =>
    screen.getByRole<HTMLSelectElement>('combobox', {
      name: 'ชนิดของแบบฝึกหัด',
    });
  const choose = (kind: ExerciseKind) =>
    userEvent.selectOptions(select(), kind);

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
        renderEditor(createExercise(kind));

        expect(select().value).toBe(kind);
        expect(screen.getByRole('button', { name })).toBeDefined();
      });

      it('should offer the earlier diagrams to a peer review', () => {
        renderEditor(createExercise(ExerciseKind.PeerReview));

        expect(
          screen.getByRole('option', { name: 'กิจกรรมที่ 1: โรงแรม' }),
        ).toBeDefined();
      });

      it('should show what is wrong with the choice', () => {
        renderEditor(null);

        expect(select().name).toBe('activities[0].exercise');
        expect(screen.getByText('ผิดที่ activities[0].exercise')).toBeDefined();
      });
    });

    describe('event', () => {
      it('should ask before what is written is lost', async () => {
        renderEditor(matching);

        await choose(ExerciseKind.Grouping);

        expect(
          screen.getByRole('dialog', { name: 'เปลี่ยนเป็น “จัดกลุ่ม” ไหม' }),
        ).toBeDefined();
        expect(onChangeSpy).not.toHaveBeenCalled();
        expect(select().value).toBe(ExerciseKind.Matching);

        await userEvent.click(screen.getByRole('button', { name: 'เปลี่ยนชนิด' }));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(
          createExercise(ExerciseKind.Grouping),
        );
        expect(screen.queryByRole('dialog')).toBeNull();
      });

      it('should keep the exercise when that is refused', async () => {
        renderEditor(matching);
        await choose(ExerciseKind.Grouping);

        await userEvent.click(screen.getByRole('button', { name: 'ใช้ชนิดเดิม' }));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(onChangeSpy).not.toHaveBeenCalled();
      });

      it('should change a kind in which nothing is written at once', async () => {
        renderEditor(createExercise(ExerciseKind.Completion));

        await choose(ExerciseKind.Matching);

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(
          createExercise(ExerciseKind.Matching),
        );
      });
    });
  });

  describe('there are no activities around it', () => {
    describe('display', () => {
      it('should offer every kind except a peer review', () => {
        renderEditor(null, {});

        expect(
          screen
            .getAllByRole<HTMLOptionElement>('option')
            .map((option) => option.value),
        ).toEqual([
          '',
          ...Object.values(ExerciseKind).filter(
            (kind) => kind !== ExerciseKind.PeerReview,
          ),
        ]);
      });
    });
  });

  describe('no kind is chosen', () => {
    describe('event', () => {
      it('should start the kind that is chosen', async () => {
        renderEditor(null);
        expect(select().selectedOptions[0]?.textContent).toBe('เลือกชนิด');

        await choose(ExerciseKind.Matching);

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(
          createExercise(ExerciseKind.Matching),
        );
      });
    });
  });
});
