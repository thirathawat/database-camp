import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  LocalProblemCode,
  RefusalCode,
  ResourceStatus,
} from 'modules/api/constants';
import type { Resource } from 'modules/api/hooks/useResource/types';

describe('<ResourceNotice />', async () => {
  const reloadSpy = vi.fn();
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));

  const { default: ResourceNotice } = await import('.');

  const renderNotice = (resource: Resource<string>) =>
    render(<ResourceNotice resource={resource} message="โหลดรายการไม่สำเร็จ" />);

  describe('resource is ready', () => {
    describe('display', () => {
      it('should say nothing', () => {
        const { container } = renderNotice({
          status: ResourceStatus.Ready,
          data: 'topics',
          reload: reloadSpy,
          isReloading: false,
        });

        expect(container.textContent).toBe('');
      });
    });
  });

  describe('resource is loading', () => {
    describe('display', () => {
      it('should say so', () => {
        renderNotice({ status: ResourceStatus.Loading });

        expect(screen.getByText('กำลังโหลด')).toBeDefined();
      });
    });
  });

  describe('server does not find it', () => {
    describe('display', () => {
      it('should say that it could not be loaded', () => {
        renderNotice({ status: ResourceStatus.NotFound });

        expect(screen.getByText('โหลดรายการไม่สำเร็จ')).toBeDefined();
      });
    });
  });

  describe('account is no longer an admin', () => {
    describe('display', () => {
      it('should say so and not offer a try that cannot work', () => {
        renderNotice({
          status: ResourceStatus.Failed,
          problem: { code: RefusalCode.AdminOnly },
          reload: reloadSpy,
          isReloading: false,
        });

        expect(screen.getByRole('alert').textContent).toBe(
          'บัญชีนี้ไม่ได้เป็นผู้ดูแลแล้ว',
        );
        expect(screen.queryByRole('button')).toBeNull();
      });
    });
  });

  describe.each([
    {
      name: 'loading failed',
      isReloading: false,
      button: 'ลองอีกครั้ง',
      reloads: 1,
    },
    {
      name: 'it is loading again',
      isReloading: true,
      button: 'กำลังลองอีกครั้ง',
      reloads: 0,
    },
  ])('$name', ({ isReloading, button, reloads }) => {
    describe('event', () => {
      it('should say what could not be loaded and offer to try again', async () => {
        renderNotice({
          status: ResourceStatus.Failed,
          problem: { code: LocalProblemCode.NoReply },
          reload: reloadSpy,
          isReloading,
        });

        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดรายการไม่สำเร็จ',
        );
        await userEvent.click(screen.getByRole('button', { name: button }));

        expect(reloadSpy).toHaveBeenCalledTimes(reloads);
      });
    });
  });
});
