import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import fieldStyles from 'common/styles/field.module.css';
import styles from './styles.module.css';

describe('<Select />', async () => {
  const onChangeSpy = vi.fn();

  const { default: Select } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be a list with the given name, look and choices', () => {
        const { container } = render(
          <Select aria-label="ชนิดความสัมพันธ์" className="extra">
            <option value="">เลือก</option>
            <option value="many">หนึ่งต่อหลาย</option>
          </Select>,
        );

        const list = screen.getByRole('combobox', {
          name: 'ชนิดความสัมพันธ์',
        });
        expect(list.classList).toContain(fieldStyles.control);
        expect(list.classList).toContain(styles.select);
        expect(container.firstElementChild?.classList).toContain('extra');
        expect(
          container.querySelector('svg')?.getAttribute('aria-hidden'),
        ).toBe('true');
        expect(screen.getAllByRole('option')).toHaveLength(2);
      });
    });

    describe('event', () => {
      it('should call onChange() when choose another option', async () => {
        const user = userEvent.setup();
        render(
          <Select aria-label="ชนิด" onChange={onChangeSpy}>
            <option value="">เลือก</option>
            <option value="many">หนึ่งต่อหลาย</option>
          </Select>,
        );

        await user.selectOptions(screen.getByRole('combobox'), 'many');

        expect(onChangeSpy).toHaveBeenCalledOnce();
      });
    });
  });
});
