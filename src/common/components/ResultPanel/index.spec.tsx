import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import characterStyles from 'common/components/Character/styles.module.css';
import { ResultKind } from './constants';

describe('<ResultPanel />', async () => {
  const { default: ResultPanel } = await import('.');
  const { default: styles } = await import('./styles.module.css');

  describe('className = placed', () => {
    describe('display', () => {
      it('should let the parent place the panel', () => {
        const ref = createRef<HTMLParagraphElement>();
        render(
          <ResultPanel kind={ResultKind.Right} className="placed" ref={ref}>
            ถูกต้อง
          </ResultPanel>,
        );

        expect(ref.current?.classList).toContain('placed');
      });
    });
  });

  describe.each`
    kind          | icon              | characterCount | smileCount
    ${'right'}    | ${'circle-check'} | ${1}           | ${1}
    ${'wrong'}    | ${'circle-x'}     | ${1}           | ${0}
    ${'ungraded'} | ${'circle-alert'} | ${0}           | ${0}
  `('kind = $kind', ({ kind, icon, characterCount, smileCount }) => {
    describe('display', () => {
      it('should show the words with an icon and the look of the kind', () => {
        const ref = createRef<HTMLParagraphElement>();
        render(
          <ResultPanel kind={kind} ref={ref}>
            ผลของคำตอบ
          </ResultPanel>,
        );

        const panel = screen.getByText('ผลของคำตอบ').parentElement;
        expect(panel).toBe(ref.current);
        expect(panel?.classList).toContain(styles[kind]);
        const picture = panel?.querySelector(`.lucide-${icon}`);
        expect(picture?.getAttribute('aria-hidden')).toBe('true');
        expect(
          panel?.getElementsByClassName(characterStyles.character as string),
        ).toHaveLength(characterCount);
        expect(
          panel?.getElementsByClassName(characterStyles.smile as string),
        ).toHaveLength(smileCount);
      });

      it('should be able to take the focus without being a tab stop', () => {
        const ref = createRef<HTMLParagraphElement>();
        render(
          <ResultPanel kind={kind} ref={ref}>
            ผลของคำตอบ
          </ResultPanel>,
        );

        ref.current?.focus();

        expect(document.activeElement).toBe(ref.current);
        expect(ref.current?.tabIndex).toBe(-1);
      });
    });
  });
});
