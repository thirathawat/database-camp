import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<DependencyFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: DependencyFields } = await import('.');

  const dependency = {
    determinants: [{ text: 'id', isGiven: false }],
    dependent: { text: 'name', isGiven: true },
  };
  const renderFields = () =>
    render(
      <DependencyFields
        part={dependency}
        path="dependencies[0]"
        name="dependency ที่ 1"
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['determinants', 'determinants[0].text', 'dependent.text'])(
        'should show what is wrong with %s',
        (path) => {
          renderFields();

          expect(screen.getByText(`ผิดที่ dependencies[0].${path}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it.each([
        ['ตัวกำหนดที่ 1', { determinants: [{ text: 'ใหม่', isGiven: false }] }],
        ['คอลัมน์ที่ถูกกำหนด', { dependent: { text: 'ใหม่', isGiven: true } }],
      ])('should report a change of "%s"', (name, change) => {
        renderFields();

        fireEvent.change(screen.getByRole('textbox', { name }), {
          target: { value: 'ใหม่' },
        });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...dependency,
          ...change,
        });
      });

      it('should add a determinant that learners have to find', async () => {
        renderFields();

        await userEvent.click(
          screen.getByRole('button', { name: 'เพิ่มตัวกำหนดใน dependency ที่ 1' }),
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...dependency,
          determinants: [
            ...dependency.determinants,
            { text: '', isGiven: false },
          ],
        });
      });
    });
  });
});
