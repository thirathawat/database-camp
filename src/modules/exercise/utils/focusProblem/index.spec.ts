import { afterEach, describe, expect, it } from 'vitest';
import focusProblem from '.';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('focusProblem()', () => {
  it('should focus the control of the problem in that exercise', () => {
    document.body.innerHTML = `
      <span id="q1-blank-0"><select id="first"></select></span>
      <span id="q2-blank-0"><select id="second"></select></span>
    `;

    focusProblem({ id: 'q2', problem: { control: 'blank-0', message: '' } });

    expect(document.activeElement?.id).toBe('second');
  });
});
