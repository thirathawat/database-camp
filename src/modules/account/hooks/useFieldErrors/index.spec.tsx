import { fireEvent, render, screen } from '@testing-library/react';
import { useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { FieldRefusal } from './types';

describe('useFieldErrors()', async () => {
  const { default: useFieldErrors } = await import('.');

  type Field = 'name' | 'email';

  interface FormProps {
    refusal?: FieldRefusal<Field>;
    found?: Partial<Record<Field, string>>;
  }

  function Form({ refusal, found = {} }: FormProps) {
    const formRef = useRef<HTMLFormElement>(null);
    const [isMistaken, setMistaken] = useState<boolean>();
    const { errorOf, showMistakes, standingRefusal, handleFieldChange } =
      useFieldErrors<Field>({ formRef, refusal });
    return (
      <form ref={formRef} onChange={handleFieldChange}>
        <input aria-label="ชื่อ" name="name" />
        <p data-testid="name">{errorOf('name')}</p>
        <input aria-label="อีเมล" name="email" />
        <p data-testid="email">{errorOf('email')}</p>
        <button type="button" onClick={() => setMistaken(showMistakes(found))}>
          ส่ง
        </button>
        <output>{String(isMistaken)}</output>
        <p data-testid="standing">{standingRefusal?.message}</p>
      </form>
    );
  }

  const field = (label: string) => screen.getByLabelText(label);
  const errorOf = (name: Field) => screen.getByTestId(name).textContent;
  const submit = () => fireEvent.click(screen.getByRole('button'));
  const answer = () => screen.getByRole('status').textContent;
  const taken = { field: 'email', message: 'ซ้ำ' } as const;

  describe('nothing is wrong', () => {
    it('should show no error and leave the focus where it is', () => {
      render(<Form />);

      submit();

      expect(errorOf('name')).toBe('');
      expect(errorOf('email')).toBe('');
      expect(answer()).toBe('false');
      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('fields are mistaken', () => {
    it('should show each mistake and go to the first field', () => {
      render(<Form found={{ name: 'ว่าง', email: 'ผิด' }} />);

      submit();

      expect(errorOf('name')).toBe('ว่าง');
      expect(errorOf('email')).toBe('ผิด');
      expect(answer()).toBe('true');
      expect(document.activeElement).toBe(field('ชื่อ'));
    });

    it('should pass over a field that was found to have none', () => {
      render(<Form found={{ name: undefined, email: 'ผิด' }} />);

      submit();

      expect(document.activeElement).toBe(field('อีเมล'));
    });

    it('should bring the field that takes the focus into view', () => {
      render(<Form found={{ email: 'ผิด' }} />);
      const scrollSpy = vi.spyOn(field('อีเมล'), 'scrollIntoView');

      submit();

      expect(scrollSpy).toHaveBeenCalledOnce();
    });

    it('should have the error in the page when the focus arrives', () => {
      const errorAtFocusSpy = vi.fn();
      render(<Form found={{ email: 'ผิด' }} />);
      field('อีเมล').addEventListener('focus', () =>
        errorAtFocusSpy(errorOf('email')),
      );

      submit();

      expect(errorAtFocusSpy).toHaveBeenCalledExactlyOnceWith('ผิด');
    });
  });

  describe('server refuses a field', () => {
    it('should show why and go to it once rendered', () => {
      const { rerender } = render(<Form />);
      screen.getByRole('button').focus();

      rerender(<Form refusal={taken} />);

      expect(errorOf('email')).toBe('ซ้ำ');
      expect(errorOf('name')).toBe('');
      expect(document.activeElement).toBe(field('อีเมล'));
    });

    it('should go to it again when the same refusal comes again', () => {
      const { rerender } = render(<Form refusal={taken} />);
      rerender(<Form />);
      screen.getByRole('button').focus();

      rerender(<Form refusal={{ ...taken }} />);

      expect(document.activeElement).toBe(field('อีเมล'));
    });

    it('should leave the focus when the same refusal is only rendered again', () => {
      const { rerender } = render(<Form refusal={taken} />);
      screen.getByRole('button').focus();

      rerender(<Form refusal={{ ...taken }} />);

      expect(document.activeElement).toBe(screen.getByRole('button'));
    });

    it('should go to it from another field of the form', () => {
      const { rerender } = render(<Form />);
      field('ชื่อ').focus();

      rerender(<Form refusal={taken} />);

      expect(document.activeElement).toBe(field('อีเมล'));
    });

    it('should leave a person who left the form where they are', () => {
      const page = (refusal?: FieldRefusal<Field>) => (
        <>
          <a href="/">หน้าแรก</a>
          <Form refusal={refusal} />
        </>
      );
      const { rerender } = render(page());
      const away = screen.getByRole('link');
      away.focus();

      rerender(page(taken));

      expect(errorOf('email')).toBe('ซ้ำ');
      expect(document.activeElement).toBe(away);
    });

    it('should show a mistake of the field over the refusal', () => {
      render(<Form refusal={taken} found={{ email: 'ผิด' }} />);

      submit();

      expect(errorOf('email')).toBe('ผิด');
    });
  });

  describe('a field changes', () => {
    const change = (label: string) =>
      fireEvent.change(field(label), { target: { value: 'a' } });
    const standing = () => screen.getByTestId('standing').textContent;

    it('should drop the refusal of that field', () => {
      render(<Form refusal={taken} />);

      change('อีเมล');

      expect(errorOf('email')).toBe('');
      expect(standing()).toBe('');
    });

    it('should keep the refusal of another field', () => {
      render(<Form refusal={taken} />);

      change('ชื่อ');

      expect(errorOf('email')).toBe('ซ้ำ');
      expect(standing()).toBe('ซ้ำ');
    });

    it('should show a later refusal of the field again', () => {
      const { rerender } = render(<Form refusal={taken} />);
      change('อีเมล');
      screen.getByRole('button').focus();

      rerender(<Form />);
      rerender(<Form refusal={taken} />);

      expect(errorOf('email')).toBe('ซ้ำ');
      expect(document.activeElement).toBe(field('อีเมล'));
    });

    it('should not drop a refusal that had not come yet', () => {
      const { rerender } = render(<Form />);
      change('อีเมล');

      rerender(<Form refusal={taken} />);

      expect(errorOf('email')).toBe('ซ้ำ');
    });
  });
});
