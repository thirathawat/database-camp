import { afterEach, describe, expect, it, vi } from 'vitest';
import focusFirstControl from '.';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('focusFirstControl()', () => {
  it('should focus the element itself when it is a control', () => {
    document.body.innerHTML = '<button id="add">เพิ่ม</button>';

    focusFirstControl(['add']);

    expect(document.activeElement?.id).toBe('add');
  });

  it('should bring the control into view', () => {
    document.body.innerHTML = '<button id="add">เพิ่ม</button>';
    const button = document.querySelector('button') as HTMLButtonElement;
    const scrollSpy = vi.spyOn(button, 'scrollIntoView');

    focusFirstControl(['add']);

    expect(scrollSpy).toHaveBeenCalledOnce();
  });

  it('should pass over missing parts and parts without a usable control', () => {
    document.body.innerHTML = `
      <div id="given"><input disabled /></div>
      <div id="row"><select id="name"></select><button>ลบ</button></div>
    `;

    focusFirstControl(['gone', 'given', 'row']);

    expect(document.activeElement?.id).toBe('name');
  });

  it('should focus what unfolds a part whose controls are folded', () => {
    document.body.innerHTML = `
      <div id="sample">
        <details><summary>ตาราง</summary><input /></details>
      </div>
    `;

    focusFirstControl(['sample']);

    expect(document.activeElement?.tagName).toBe('SUMMARY');
  });
});
