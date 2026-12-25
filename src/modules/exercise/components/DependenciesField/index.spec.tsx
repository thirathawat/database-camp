import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import DependenciesField from '.';

const onAnswerChangeSpy = vi.fn();

describe('<DependenciesField />', () => {
  describe('gaps are not shown', () => {
    describe('event', () => {
      it('should report the list with the added dependency', async () => {
        const user = userEvent.setup();
        render(
          <DependenciesField
            id="q1"
            exercise={{
              kind: ExerciseKind.FunctionalDependencies,
              dependencies: [],
              wordBank: ['name'],
              showsGaps: false,
            }}
            answer={{
              kind: ExerciseKind.FunctionalDependencies,
              dependencies: [],
            }}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        await user.click(
          screen.getByRole('button', { name: 'เพิ่ม dependency' }),
        );

        expect(onAnswerChangeSpy).toHaveBeenCalledExactlyOnceWith({
          kind: ExerciseKind.FunctionalDependencies,
          dependencies: [{ determinants: [''], dependent: '' }],
        });
      });
    });
  });
  describe.each`
    showsGaps | offered
    ${true}   | ${['', 'name']}
    ${false}  | ${['', 'name', 'guest_id']}
  `('gaps shown is $showsGaps', ({ showsGaps, offered }) => {
    describe('display', () => {
      it('should offer the word bank, and the given columns to add to', () => {
        const dependencies = [
          { determinants: ['guest_id', ''], dependent: '' },
        ];

        render(
          <DependenciesField
            id="q1"
            exercise={{
              kind: ExerciseKind.FunctionalDependencies,
              dependencies,
              wordBank: ['name'],
              showsGaps,
            }}
            answer={{
              kind: ExerciseKind.FunctionalDependencies,
              dependencies,
            }}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        const lists = screen.getAllByRole<HTMLSelectElement>('combobox');
        expect(
          lists.map((list) => [...list.options].map((o) => o.value)),
        ).toEqual([offered, offered]);
      });
    });
  });
});
