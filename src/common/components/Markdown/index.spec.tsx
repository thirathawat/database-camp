import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ScrollableTableProps } from './components/ScrollableTable/types';

describe('<Markdown />', async () => {
  const ScrollableTableSpy = vi.fn<(props: ScrollableTableProps) => ReactNode>(
    ({ children }) => <table>{children}</table>,
  );
  vi.doMock('./components/ScrollableTable', () => ({
    default: ScrollableTableSpy,
  }));

  const { default: Markdown } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should turn Markdown into its elements', () => {
        render(<Markdown>{'## คีย์\n\nแต่ละแถวมี **คีย์** ของตัวเอง'}</Markdown>);

        expect(
          screen.getByRole('heading', { level: 2, name: 'คีย์' }),
        ).toBeDefined();
        expect(screen.getByText('คีย์', { selector: 'strong' })).toBeDefined();
      });

      it('should turn a pipe table into a table that can scroll', () => {
        render(
          <Markdown>{'| id | name |\n| -- | ---- |\n| 1 | a |'}</Markdown>,
        );

        expect(
          screen.getByRole('columnheader', { name: 'name' }),
        ).toBeDefined();
        expect(screen.getByRole('cell', { name: 'a' })).toBeDefined();
        expect(ScrollableTableSpy).toHaveBeenCalledOnce();
      });

      it('should keep HTML as text rather than make elements of it', () => {
        const { container } = render(
          <Markdown>{'ชื่อ <img src="x" alt="y"> และ <b>คีย์</b>'}</Markdown>,
        );

        expect(container.querySelector('img, b')).toBeNull();
        expect(container.textContent).toContain('<b>คีย์</b>');
      });

      it('should drop the address of a link that would run a script', () => {
        render(<Markdown>{'[กด](javascript:alert(1))'}</Markdown>);

        expect(screen.getByText('กด').getAttribute('href')).toBe('');
      });
    });
  });

  describe('class name is given', () => {
    describe('display', () => {
      it('should keep it around the text', () => {
        const { container } = render(<Markdown className="extra">คีย์</Markdown>);

        expect(container.firstElementChild?.classList).toContain('extra');
      });
    });
  });
});
