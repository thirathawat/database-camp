import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { CharacterProps } from 'common/components/Character/types';
import { ResultKind } from './constants';

describe('<ResultPanel />', async () => {
  vi.doMock('common/components/Character', () => ({
    default: ({ mood }: CharacterProps) => <span data-mood={mood} />,
  }));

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
    kind          | icon              | mood
    ${'right'}    | ${'circle-check'} | ${'smile'}
    ${'wrong'}    | ${'circle-x'}     | ${'think'}
    ${'ungraded'} | ${'circle-alert'} | ${undefined}
  `('kind = $kind', ({ kind, icon, mood }) => {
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
        const picture = panel?.querySelector('svg');
        expect(picture?.classList).toContain(`lucide-${icon}`);
        expect(picture?.getAttribute('aria-hidden')).toBe('true');
        expect(
          panel?.querySelector('[data-mood]')?.getAttribute('data-mood'),
        ).toBe(mood);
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
