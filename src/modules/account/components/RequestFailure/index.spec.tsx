import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';

describe('<RequestFailure />', async () => {
  const onRetrySpy = vi.fn();

  const { default: RequestFailure } = await import('.');

  describe.each`
    code                                | message
    ${LocalProblemCode.NoReply}         | ${'ไม่ได้รับคำตอบ คำขออาจส่งไม่ถึงระบบ'}
    ${LocalProblemCode.ReplyUnreadable} | ${'ระบบขัดข้อง จึงยืนยันผลไม่ได้'}
    ${RefusalCode.Unexpected}           | ${'ระบบขัดข้อง จึงยืนยันผลไม่ได้'}
  `('code = $code', ({ code, message }) => {
    describe('event', () => {
      it('should say what is known and try again when click the button', async () => {
        const user = userEvent.setup();
        render(<RequestFailure code={code} onRetry={onRetrySpy} />);

        expect(screen.getByRole('alert').textContent).toContain(message);
        await user.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));

        expect(onRetrySpy).toHaveBeenCalledOnce();
      });
    });
  });
});
