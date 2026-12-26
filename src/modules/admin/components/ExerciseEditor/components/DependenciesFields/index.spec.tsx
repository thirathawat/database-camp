import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import createExercise from 'modules/admin/utils/createExercise';
import createExercisePart from 'modules/admin/utils/createExercisePart';
import { ExerciseKind } from 'modules/api/constants';

describe('<DependenciesFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: DependenciesFields } = await import('.');

  const exercise = {
    ...createExercise(ExerciseKind.FunctionalDependencies),
    decoys: ['salary'],
  };
  const dependency = createExercisePart(ExerciseKind.FunctionalDependencies);
  const renderFields = () =>
    render(
      <DependenciesFields
        path="exercise"
        value={exercise}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each([
        'dependencies',
        'dependencies[0]',
        'dependencies[0].dependent.text',
        'decoys[0]',
      ])('should show what is wrong with %s', (path) => {
        renderFields();

        expect(screen.getByText(`ผิดที่ exercise.${path}`)).toBeDefined();
      });
    });

    describe('event', () => {
      it.each([
        ['เพิ่ม dependency', { dependencies: [dependency, dependency] }],
        ['เพิ่มตัวหลอก', { decoys: ['salary', ''] }],
      ])('should report what "%s" does', async (name, change) => {
        renderFields();

        await userEvent.click(screen.getByRole('button', { name }));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...exercise,
          ...change,
        });
      });

      it('should say what hiding the gaps does and report it', async () => {
        renderFields();

        await userEvent.click(
          screen.getByRole('checkbox', {
            name: 'แสดงช่องที่ต้องเติม',
            description: 'ถ้าไม่แสดง ผู้เรียนต้องคิดเองว่ามีกี่ dependency และกี่ตัวกำหนด',
          }),
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...exercise,
          showsGaps: false,
        });
      });
    });
  });
});
