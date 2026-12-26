import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ContentCollection } from 'modules/api/constants';

describe('<DeletePartPanel />', async () => {
  const onDeleteSpy = vi.fn();

  const { default: DeletePartPanel } = await import('.');

  const renderPanel = () =>
    render(
      <DeletePartPanel
        kind="คำถาม"
        name="คำถามที่ 2"
        collection={ContentCollection.Exams}
        onDelete={onDeleteSpy}
      />,
    );
  const ask = () =>
    userEvent.click(screen.getByRole('button', { name: 'ลบคำถาม' }));

  describe('normal behavior', () => {
    describe('event', () => {
      it('should ask, say when it counts and delete once', async () => {
        renderPanel();
        expect(screen.getByRole('heading', { name: 'ลบคำถามนี้' })).toBeDefined();
        await ask();
        expect(
          screen.getByRole('dialog', { name: 'ลบคำถาม “คำถามที่ 2” ไหม' })
            .textContent,
        ).toContain('คำถามหายจากแบบทดสอบเมื่อบันทึกแบบทดสอบ');
        expect(onDeleteSpy).not.toHaveBeenCalled();

        await userEvent.click(
          screen.getByRole('button', { name: 'ลบจากแบบทดสอบ' }),
        );

        expect(onDeleteSpy).toHaveBeenCalledOnce();
      });

      it('should keep the part when that is refused', async () => {
        renderPanel();
        await ask();

        await userEvent.click(screen.getByRole('button', { name: 'ไม่ลบ' }));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(onDeleteSpy).not.toHaveBeenCalled();
      });
    });
  });
});
