import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import getDescriptions from '.';

describe('getDescriptions()', () => {
  it('should return the texts in the order that the element names them', () => {
    render(
      <>
        <p id="rule">ไม่เกิน 40 ตัวอักษร</p>
        <p id="mistake">กรอกชื่อ</p>
        <input aria-describedby="mistake rule" />
      </>,
    );

    expect(getDescriptions(screen.getByRole('textbox'))).toEqual([
      'กรอกชื่อ',
      'ไม่เกิน 40 ตัวอักษร',
    ]);
  });

  it('should return nothing for an element without a description', () => {
    render(<input />);

    expect(getDescriptions(screen.getByRole('textbox'))).toEqual([]);
  });
});
